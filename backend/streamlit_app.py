import html
import os
import re
from pathlib import Path

import httpx
import streamlit as st
from dotenv import load_dotenv

load_dotenv()

# Streamlit Community Cloud: keys pasted into the app's Secrets become env vars.
try:
    for _name, _value in st.secrets.items():
        if isinstance(_value, str) and not os.getenv(_name):
            os.environ[_name] = _value
except Exception:  # noqa: BLE001 - no secrets file locally is fine
    pass

# Ship-with-the-repo index: the textbook is embedded once and committed, so the
# hosted app answers immediately instead of re-indexing on every start.
_PREBUILT = Path(__file__).resolve().parent / "index"
if not os.getenv("RAG_DATA_DIR") and _PREBUILT.is_dir():
    os.environ["RAG_DATA_DIR"] = str(_PREBUILT)
    # The shipped index was embedded in-app (fastembed), so queries must be too,
    # whichever provider (Groq, Gemini, OpenAI) writes the answers.
    os.environ.setdefault("RAG_EMBEDDINGS", "fastembed")

from rag import llm  # noqa: E402
from rag.chunking import chunk_documents  # noqa: E402
from rag.config import get_openai_api_key  # noqa: E402
from rag.dedup import compute_file_hash, is_file_indexed, mark_file_indexed  # noqa: E402
from rag.graph import NOT_FOUND_ANSWER  # noqa: E402
from rag.ingest import extract_text_from_file, save_uploaded_file  # noqa: E402
from rag.quiz import generate_quiz_question, grade_quiz_answer  # noqa: E402
from rag.rag import run_agentic_rag  # noqa: E402
from rag.service import index_file  # noqa: E402
from rag.vectorstore import delete_chunks_for_source, get_vectorstore, index_chunks  # noqa: E402

DATASET_DIR = Path(__file__).resolve().parent / "course_data"
PROVIDER_LABELS = {"groq": "Groq", "anthropic": "Anthropic Claude", "gemini": "Google Gemini", "openai": "OpenAI"}
DOMAINS = [
    ("1 · Trigonometric functions (Ch. 5)", "Angles and radians, the unit circle, the six functions, right-triangle trigonometry"),
    ("2 · Periodic functions (Ch. 6)", "Graphs of sine, cosine and the others: amplitude, period, phase shift; inverse functions"),
    ("3 · Identities and equations (Ch. 7)", "Verifying identities, sum/difference, double- and half-angle, product-to-sum, solving equations, modelling"),
    ("4 · Applications of trigonometry (Ch. 8)", "Law of Sines and Cosines, polar coordinates and graphs, complex numbers in polar form, parametric equations, vectors"),
]
PROVIDER_ENV = {"groq": "GROQ_API_KEY", "anthropic": "ANTHROPIC_API_KEY", "gemini": "GEMINI_API_KEY", "openai": "OPENAI_API_KEY"}


def _show_api_settings():
    """Sidebar: which model provider answers, and a key if none is configured."""
    with st.sidebar:
        st.header("Settings")
        providers = list(PROVIDER_LABELS)
        current = llm.provider()
        chosen = st.selectbox(
            "Answer model provider",
            providers,
            index=providers.index(current) if current in providers else 0,
            format_func=PROVIDER_LABELS.get,
        )
        os.environ["RAG_PROVIDER"] = chosen

        if os.getenv(PROVIDER_ENV[chosen], "").strip():
            st.caption(f"{PROVIDER_LABELS[chosen]} key loaded from the app settings (Streamlit secrets or backend/.env).")
        else:
            entered_key = st.text_input(
                f"{PROVIDER_LABELS[chosen]} API key",
                type="password",
                help="Used only for this browser session and never stored.",
            )
            if entered_key:
                st.session_state.openai_api_key = entered_key

        st.caption(f"Model: {llm.chat_model_name()}  \nEmbeddings: {llm.embedding_model_name()}")


def _get_active_openai_api_key():
    """Return the session key first, then the key from backend/.env."""
    return get_openai_api_key(st.session_state.get("openai_api_key"))


def _warn_missing_api_key():
    """Show one consistent message when no key is available."""
    label = PROVIDER_LABELS.get(llm.provider(), "model provider")
    st.warning(
        f"No {label} API key found. Add it in the sidebar, or put "
        f"{PROVIDER_ENV.get(llm.provider(), 'the key')} in backend/.env and restart the app."
    )


def _indexed_chunk_count():
    try:
        return get_vectorstore().count()
    except Exception:
        return 0


def _embedding_server_ok():
    """True when a local embedding server is configured and answering (or none is needed)."""
    url = llm.embed_base_url()
    if not url or not url.startswith("http://127.0.0.1"):
        return True
    try:
        return httpx.get(url.rstrip("/") + "/models", timeout=2).status_code == 200
    except httpx.HTTPError:
        return False


def _show_friendly_error(exc):
    """Turn a failed model or database call into a message a student can act on."""
    text = f"{type(exc).__name__}: {exc}"
    lowered = text.lower()
    if ("connection" in lowered or "127.0.0.1" in lowered) and not _embedding_server_ok():
        st.error(
            "The embedding server is not running, so the textbook cannot be searched. "
            "Start it (see backend/README) and try again."
        )
    elif "401" in lowered or "invalid api key" in lowered or "authentication" in lowered:
        st.error("The API key was rejected. Check the key in the sidebar or in backend/.env.")
    elif "429" in lowered or "rate limit" in lowered:
        st.error("The answer model's free-tier limit was reached. Wait a minute and ask again.")
    elif "403" in lowered:
        st.error("The model provider refused the request (403). This key may not have access to the model.")
    else:
        st.error("Something went wrong while answering. Please try again.")
    with st.expander("Technical details"):
        st.code(text)


def _pretty_source(source):
    """Precalculus2e_5.2_Unit-Circle-Sine.md -> Precalculus 2e, §5.2 Unit Circle Sine"""
    match = re.match(r"Precalculus2e_(\d+\.\d+)_(.+)\.md$", str(source))
    if not match:
        return str(source)
    return f"Precalculus 2e, §{match.group(1)} {match.group(2).replace('-', ' ')}"


_CITATION = re.compile(r"\[(?P<source>[^\[\]]*?),\s*page\s*(?P<page>[^,\]]*?),\s*chunk\s*(?P<chunk>\d+)\]")


def _display_answer(text):
    """Readable answer: short citations and headings no bigger than the page's own.

    [Precalculus2e_8.2_Law-of-Cosines.md, page None, chunk 5] -> [§8.2, passage 5].
    Only the display changes; citation checking uses the raw answer.
    """

    def short(match):
        section = re.match(r"Precalculus2e_(\d+\.\d+)_", match.group("source").strip())
        name = f"§{section.group(1)}" if section else match.group("source").strip()
        page = match.group("page").strip()
        page_part = f", p. {page}" if page and page.lower() not in ("none", "n/a", "null") else ""
        return f"[{name}{page_part}, passage {match.group('chunk')}]"

    text = _CITATION.sub(short, text)
    return re.sub(r"^#{1,3} ", "#### ", text, flags=re.M)


def _format_page(page):
    """Show missing page numbers in a friendly way."""
    return page or "N/A"


def _format_distance(distance):
    """Show Chroma distance values consistently."""
    if isinstance(distance, (int, float)):
        return f"{distance:.4f}"

    return "N/A"


def _preview_text(text, limit=3000):
    """Trim long chunks so the UI stays easy to scan."""
    if len(text) <= limit:
        return text

    return f"{text[:limit]}..."


def _extract_citation_keys(text):
    """Parse citations like [file.pdf, page 2, chunk 1]."""
    citation_pattern = re.compile(
        r"\[(?P<source>.*?),\s*page\s*(?P<page>.*?),\s*chunk\s*(?P<chunk>\d+)\]",
        re.IGNORECASE,
    )
    citations = set()

    for match in citation_pattern.finditer(text):
        citations.add(
            (
                match.group("source").strip(),
                str(match.group("page")).strip(),
                int(match.group("chunk")),
            )
        )

    return citations


def _chunk_key(chunk):
    """Create a comparable key from chunk metadata."""
    metadata = chunk.get("metadata", {})
    return (
        str(metadata.get("source", "")).strip(),
        str(metadata.get("page", "")).strip(),
        int(metadata.get("chunk_id", -1)),
    )


def _find_cited_chunks_in_trace(answer, trace):
    """Find only chunks cited by the final answer."""
    cited_keys = _extract_citation_keys(answer)
    cited_chunks = []
    seen_keys = set()

    for attempt in trace:
        for chunk in attempt.get("retrieved_chunks", []):
            key = _chunk_key(chunk)
            if key in cited_keys and key not in seen_keys:
                cited_chunks.append(chunk)
                seen_keys.add(key)

    return cited_chunks


def _highlight_relevant_excerpt(chunk_text, answer_text):
    """Show the full cited chunk and highlight answer terms when possible."""
    clean_answer = re.sub(r"\[[^\]]+\]", " ", answer_text)
    stop_words = {
        "the",
        "and",
        "that",
        "this",
        "with",
        "from",
        "page",
        "chunk",
        "speaks",
        "following",
    }
    terms = []

    for term in re.findall(r"[A-Za-z][A-Za-z0-9+-]{1,}", clean_answer):
        normalized = term.lower()
        is_short_acronym = len(term) <= 3 and term.isupper()

        if (
            (len(term) >= 4 or is_short_acronym)
            and normalized not in stop_words
            and normalized not in terms
        ):
            terms.append(normalized)

    escaped_excerpt = html.escape(chunk_text)

    for term in sorted(terms, key=len, reverse=True):
        escaped_term = re.escape(html.escape(term))
        escaped_excerpt = re.sub(
            escaped_term,
            lambda match: f"<mark>{match.group(0)}</mark>",
            escaped_excerpt,
            flags=re.IGNORECASE,
        )

    return escaped_excerpt


def _show_trace_summary(trace):
    """Display a short summary of the agent loop."""
    total_attempts = len(trace)
    final_decision = trace[-1]["decision"] if trace else "none"
    answer_found = final_decision == "answer"

    st.info(
        f"Agent summary: {total_attempts} attempt(s) | "
        f"final decision: {final_decision.upper()} | "
        f"answer found: {'Yes' if answer_found else 'No'}"
    )


def _show_retrieved_chunk(index, chunk, evidence_text=None):
    """Display one retrieved chunk with readable metadata."""
    metadata = chunk["metadata"]
    source = metadata.get("source", "unknown")
    page = _format_page(metadata.get("page"))
    chunk_id = metadata.get("chunk_id", "unknown")
    distance = _format_distance(chunk.get("distance"))
    text = chunk.get("text", "")

    st.markdown(f"**Source {index}: {_pretty_source(source)}**")
    details = [f"chunk {chunk_id}", f"distance {distance}"]
    if metadata.get("page") is not None:
        details.insert(0, f"page {page}")
    st.caption(" · ".join(details) + f" · file {source}")

    if evidence_text:
        st.markdown("**Relevant chunk**")
        # Textbook headings inside a passage stay small (bold), not page-sized.
        excerpt = re.sub(r"^#{1,6} +(.+)$", r"**\1**", text, flags=re.M)
        st.markdown(
            _highlight_relevant_excerpt(excerpt, evidence_text),
            unsafe_allow_html=True,
        )
    else:
        st.write(_preview_text(text))


def _show_agent_trace(trace):
    """Render the full per-attempt agent trace."""
    st.subheader("Agent Trace")

    if not trace:
        st.write("No agent trace yet.")
        return

    _show_trace_summary(trace)

    for attempt in trace:
        decision = attempt["decision"] or "no decision"
        title = f"Attempt {attempt['attempt']} - {decision.upper()}"

        with st.expander(title):
            st.write(f"Retrieval query used: {attempt['query']}")
            st.write(f"LLM decision: {decision}")
            st.write(f"LLM reason: {attempt['reason']}")

            if decision == "retry" and attempt["rewritten_query"]:
                st.write(f"Rewritten query: {attempt['rewritten_query']}")

            retrieved_count = len(attempt.get("retrieved_chunks", []))
            st.write(f"Retrieved chunks: {retrieved_count}")
            st.caption("Only cited evidence is shown outside the trace.")


def _show_cited_chunks(cited_chunks, evidence_text):
    """Show only the chunks cited by an answer or quiz evaluation."""
    st.subheader("Sources used for this answer")

    if not cited_chunks:
        st.info("No cited passage could be matched to the retrieved textbook passages.")
        return

    for index, chunk in enumerate(cited_chunks, start=1):
        _show_retrieved_chunk(index, chunk, evidence_text=evidence_text)

        if index < len(cited_chunks):
            st.divider()


def _show_indexing_controls():
    """Shared upload and indexing controls used before both app modes."""
    if "active_sources" not in st.session_state:
        st.session_state.active_sources = []

    uploaded_files = st.file_uploader(
        "Upload documents",
        type=["pdf", "txt", "docx", "md"],
        accept_multiple_files=True,
    )

    if st.button("Index documents"):
        openai_api_key = _get_active_openai_api_key()

        if not openai_api_key:
            _warn_missing_api_key()
            return

        if not uploaded_files:
            st.warning("Please upload at least one document first.")
        else:
            with st.spinner("Saving, chunking, and indexing documents..."):
                documents = []
                chunks = []
                indexed_count = 0
                files_indexed = 0
                skipped_files = []
                active_sources = []

                for uploaded_file in uploaded_files:
                    saved_path = save_uploaded_file(uploaded_file)
                    active_sources.append(saved_path.name)
                    file_hash = compute_file_hash(saved_path)

                    if is_file_indexed(file_hash):
                        skipped_files.append(saved_path.name)
                        continue

                    file_documents = extract_text_from_file(saved_path)
                    file_chunks = chunk_documents(file_documents)
                    delete_chunks_for_source(saved_path.name)
                    try:
                        file_indexed_count = index_chunks(
                            file_chunks,
                            openai_api_key=openai_api_key,
                        )
                    except Exception as exc:  # noqa: BLE001
                        _show_friendly_error(exc)
                        return

                    # Only mark the file after Chroma accepts its chunk embeddings.
                    if file_indexed_count > 0:
                        mark_file_indexed(file_hash, saved_path.name)
                        files_indexed += 1

                    documents.extend(file_documents)
                    chunks.extend(file_chunks)
                    indexed_count += file_indexed_count

            st.session_state.active_sources = active_sources
            st.session_state.quiz_item = None
            st.session_state.quiz_grade = None

            if files_indexed > 0:
                st.success("Documents saved, chunked, and indexed.")
            else:
                st.info("No new files were indexed in this run.")

            st.write(f"Files uploaded: {len(uploaded_files)}")
            st.write(f"Files indexed: {files_indexed}")
            st.write(f"Files skipped (already indexed): {len(skipped_files)}")
            st.write(f"Extracted text sections/pages: {len(documents)}")
            st.write(f"Chunks created: {len(chunks)}")
            st.write(f"Chunks indexed: {indexed_count}")

            for filename in skipped_files:
                st.info(f"Skipping already indexed file: {filename}")

            with st.expander("Preview extracted text"):
                if not documents:
                    if skipped_files:
                        st.write(
                            "All uploaded files were skipped because they were "
                            "already indexed. You can ask questions now."
                        )
                    else:
                        st.write("No text could be extracted from these files.")
                else:
                    for index, document in enumerate(documents, start=1):
                        page = _format_page(document["page"])
                        preview = document["text"][:1000]

                        st.markdown(
                            f"**Section {index}: {document['source']} "
                            f"(page: {page})**"
                        )
                        st.write(preview)

            with st.expander("Preview chunks"):
                if not chunks:
                    if skipped_files:
                        st.write(
                            "No chunks were created in this run because the "
                            "uploaded files were already indexed."
                        )
                    else:
                        st.write("No chunks were created.")
                else:
                    for index, chunk in enumerate(chunks, start=1):
                        metadata = chunk["metadata"]
                        page = _format_page(metadata["page"])
                        preview = chunk["text"][:1000]

                        st.markdown(
                            f"**Chunk {index}: {metadata['source']} "
                            f"(page: {page}, id: {metadata['chunk_id']})**"
                        )
                        st.write(preview)


def _show_dataset_controls():
    """Sidebar: what is indexed, and one click to index the textbook dataset."""
    with st.sidebar:
        st.header("Dataset")
        st.caption(
            "OpenStax Precalculus 2e, Chapters 5–8 (trigonometry), CC BY-NC-SA 4.0. "
            "Built by data_prep/build_dataset.py."
        )
        with st.expander("Topics covered (4 chapters)"):
            for name, topics in DOMAINS:
                st.markdown(f"**{name}**")
                st.caption(topics)
        count = _indexed_chunk_count()
        files = sorted(DATASET_DIR.glob("Precalculus2e_*.md"))
        if count:
            st.success(f"{count:,} passages indexed and ready.")
        else:
            st.warning("Nothing is indexed yet.")
        if not _embedding_server_ok():
            st.error("Embedding server not reachable at " + str(llm.embed_base_url()))

        if st.button(f"Index the textbook dataset ({len(files)} sections)", disabled=not files):
            key = _get_active_openai_api_key()
            progress = st.progress(0.0, text="Indexing sections…")
            indexed = skipped = 0
            try:
                for n, path in enumerate(files, 1):
                    result = index_file(path, key)
                    indexed += result["status"] == "indexed"
                    skipped += result["status"] == "skipped"
                    progress.progress(n / len(files), text=f"Indexed {n}/{len(files)}: {path.stem}")
            except Exception as exc:  # noqa: BLE001
                _show_friendly_error(exc)
                return
            st.success(f"Done: {indexed} sections indexed, {skipped} already indexed.")
            st.rerun()


def _show_ask_questions_tab():
    """Ask a question: answer, cited sources, agent trace, and every empty/error state."""
    st.subheader("Ask a question")
    if _indexed_chunk_count() == 0:
        st.info(
            "No documents are indexed yet. Click **Index the textbook dataset** in the "
            "sidebar (or upload your own files below), then ask a question."
        )
        return

    with st.form("ask_form"):
        question = st.text_input(
            "Your question about trigonometry",
            placeholder="e.g. State the Law of Cosines.",
        )
        submitted = st.form_submit_button("Ask")

    if not submitted:
        st.caption(
            "Answers come only from the textbook. Every claim is cited, and questions "
            "the textbook cannot answer are declined."
        )
        return

    if not question.strip():
        st.warning("Please enter a question first.")
        return

    openai_api_key = _get_active_openai_api_key()
    if not openai_api_key:
        _warn_missing_api_key()
        return

    try:
        with st.spinner("Searching the textbook, checking the evidence and writing an answer…"):
            result = run_agentic_rag(question, openai_api_key=openai_api_key)
    except Exception as exc:  # noqa: BLE001
        _show_friendly_error(exc)
        return

    if NOT_FOUND_ANSWER in result["answer"]:
        st.warning(
            f"**Not in the textbook.** {NOT_FOUND_ANSWER} "
            "Athenix only answers from the indexed trigonometry chapters, so it will not guess."
        )
        if result["trace"]:
            st.caption(f"Reason: {result['trace'][-1].get('reason') or 'not enough supporting evidence.'}")
    else:
        st.subheader("Answer")
        st.markdown(_display_answer(result["answer"]))
        _show_cited_chunks(
            _find_cited_chunks_in_trace(result["answer"], result["trace"]),
            result["answer"],
        )

    _show_agent_trace(result["trace"])


def _show_quiz_mode_tab():
    """Show the beginner-friendly quiz workflow."""
    st.subheader("Quiz Mode")
    if _indexed_chunk_count() == 0:
        st.info("No documents are indexed yet. Index the textbook dataset in the sidebar first.")
        return

    if "quiz_item" not in st.session_state:
        st.session_state.quiz_item = None

    if "quiz_grade" not in st.session_state:
        st.session_state.quiz_grade = None

    topic = st.text_input(
        "Topic",
        placeholder="Optional: enter a topic from your documents",
    )

    active_sources = st.session_state.get("active_sources", [])
    if active_sources:
        st.info(f"Quiz Mode is using: {', '.join(active_sources)}")
    else:
        st.info(
            "Quiz Mode will search all indexed documents. Index or re-index "
            "uploaded files in this session to focus the quiz on those files."
        )

    if st.button("Generate Quiz Question"):
        openai_api_key = _get_active_openai_api_key()

        if not openai_api_key:
            _warn_missing_api_key()
            return

        try:
            with st.spinner("Generating a quiz question from your documents..."):
                st.session_state.quiz_item = generate_quiz_question(
                    topic,
                    openai_api_key=openai_api_key,
                    source_filters=active_sources,
                )
                st.session_state.quiz_grade = None
        except Exception as exc:  # noqa: BLE001
            _show_friendly_error(exc)
            return

    if not st.session_state.quiz_item:
        st.write("Generate a question when you are ready to practice.")
        return

    quiz_item = st.session_state.quiz_item

    st.markdown("**Question**")
    st.write(quiz_item["question"])

    user_answer = st.text_area(
        "Your answer",
        key="quiz_user_answer",
        height=140,
    )

    if st.button("Submit Answer"):
        openai_api_key = _get_active_openai_api_key()

        if not openai_api_key:
            _warn_missing_api_key()
            return

        if not user_answer.strip():
            st.warning("Please enter an answer before submitting.")
        else:
            try:
                with st.spinner("Grading your answer..."):
                    st.session_state.quiz_grade = grade_quiz_answer(
                        quiz_item["question"],
                        user_answer,
                        quiz_item["source_chunks"],
                        openai_api_key=openai_api_key,
                    )
            except Exception as exc:  # noqa: BLE001
                _show_friendly_error(exc)
                return

    if st.session_state.quiz_grade:
        grade = st.session_state.quiz_grade

        st.subheader("Quiz Result")
        st.write(f"Score: {grade['score']}/100")
        st.write(f"Result: {'Correct' if grade['is_correct'] else 'Incorrect'}")
        st.write(f"Feedback: {grade['feedback']}")
        st.write(f"Ideal answer: {grade['ideal_answer']}")
        st.write(f"Citation: {grade['citation']}")
        _show_cited_chunks(
            grade.get("cited_chunks", []),
            f"{grade['ideal_answer']} {grade['feedback']}",
        )


st.set_page_config(page_title="Athenix · Trigonometry tutor", page_icon="📐", layout="wide")

st.title("Athenix")
st.caption(
    "Wisdom with receipts: a trigonometry tutor that answers only from the textbook, "
    "shows the passage behind every answer, and declines when the textbook has no answer."
)

_show_api_settings()
_show_dataset_controls()

mode = st.radio(
    "Mode",
    ["Ask Questions", "Quiz Mode"],
    horizontal=True,
    key="active_mode",
)

if mode == "Quiz Mode":
    _show_quiz_mode_tab()
else:
    _show_ask_questions_tab()

with st.expander("Upload your own documents (optional)"):
    _show_indexing_controls()
