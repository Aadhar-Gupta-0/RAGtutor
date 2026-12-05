# Athenix

**A course-grounded AI tutor: every answer, lesson and flashcard points at the passage it came from.**

Load a course and Athenix runs four agents over it, all in the Next.js app (`frontend/`, deployed on Vercel) on top of one Python RAG backend (`backend/`, deployed on Render):

| Module | Route | What it does |
|---|---|---|
| **Proof** | `/proof` | Ask a question; the LangGraph agent retrieves, grades the evidence, retries or declines, and answers with verified citations and a visible trace. |
| **Board** | `/board` | A chalkboard professor. `POST /board/lesson` returns a lesson as JSON drawing steps (write, line, rect, ellipse, plot, erase, clear) with narration and passage citations; the browser draws and speaks it step by step. *Raise hand* sends the question plus what is on the board and splices the answer into the lesson. |
| **Studio** | `/studio` | `POST /studio/generate` writes cited notes, flashcards or a quiz for a section or topic. Flashcards are scheduled with FSRS-4.5; quiz results and flashcard recall give a mastery score per section, a knowledge map, a wrong-answer log and weak spots that open on the Board. Study data stays in the browser (localStorage). |
| **Live** | `/live` | The original voice professor on a shared tldraw whiteboard (OpenAI Realtime), which calls Proof for every course fact. |

Model output is checked in code before it reaches the student (`backend/rag/tutor.py`): board coordinates are clamped, plot expressions are whitelisted, citations must point at retrieved passages, and anything ungrounded becomes a decline.

The two original projects it grew from:

- **Agentic RAG pipeline** (`backend/`), from [vdeeplearning/agentic-rag-tutor](https://github.com/vdeeplearning/agentic-rag-tutor).
- **Trace whiteboard** (`frontend/`, now the Live module), from [saintade/trace](https://github.com/saintade/trace).

## Architecture

```mermaid
flowchart LR
  subgraph Browser["frontend/ (Next.js + tldraw)"]
    Board["Whiteboard + voice professor"]
    Panel["Course panel: Ask / Quiz / Library"]
  end
  Board -- "ask_course_knowledge tool" --> Proxy["/api/rag/* proxy"]
  Panel --> Proxy
  Proxy --> API["backend/api.py (FastAPI)"]
  API --> Graph["LangGraph agent"]
  Graph --> Retrieve["Hybrid retrieve: Chroma embeddings + BM25, fused with RRF"]
  Retrieve --> Grade{"Evidence grader"}
  Grade -- "retry (rewritten query, up to 3 tries)" --> Retrieve
  Grade -- "answer" --> Answer["Answer with [file, page, chunk] citations"]
  Grade -- "stop" --> Decline["The answer is not found in the uploaded documents."]
  Answer --> Check{"Every citation in the retrieved chunks?"}
  Check -- "no: repair once, else decline" --> Decline
```

### Pipeline stages (`backend/rag/`)

| Stage | File | What it does |
|---|---|---|
| Ingestion | `ingest.py` | Extracts text from PDF (per page), DOCX, TXT, MD |
| Dedup | `dedup.py` | Skips files already indexed (SHA-256 of contents) |
| Chunking | `chunking.py` | 3,000-character chunks with 300-character overlap; keeps file, page and chunk id |
| Embedding + store | `vectorstore.py` | OpenAI `text-embedding-3-small` into persistent ChromaDB |
| Hybrid retrieval | `vectorstore.py`, `hybrid.py` | Semantic top-k + BM25 keyword top-k, fused with Reciprocal Rank Fusion |
| Agent loop | `graph.py` | retrieve → grade evidence → answer / retry with rewritten query / stop |
| Grounded answer | `rag.py`, `prompts.py` | Answers only from chunks and cites `[file, page N, chunk M]`; rejects answers citing chunks it did not retrieve |
| API | `service.py`, `../api.py` | Resolves citations to chunk text and marks each as verified |
| Evaluation | `../eval/run_eval.py` | Scores a labelled question set: refusals, retrieval and citation hit rates |

## Run it locally

You need Python 3.11+, Node.js 22+ and an API key: **OpenAI** for everything, or **Google Gemini** for everything except the voice professor. With `GEMINI_API_KEY` set and no OpenAI key, the backend uses Gemini through Google's OpenAI-compatible endpoint, with `gemini-3.5-flash-lite` for answers and `gemini-embedding-001` for embeddings. Voice uses OpenAI's Realtime API and stays off without an OpenAI key.

**1. Backend** (terminal 1):

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env           # macOS/Linux: cp .env.example .env  — then put your key in it
uvicorn api:app --port 8000
```

**2. Frontend** (terminal 2):

```bash
cd frontend
npm install
copy .env.example .env.local     # put the same OPENAI_API_KEY in it
npm run dev
```

Open http://localhost:3000. Click **Course → Library** to add course files, or drop a PDF on the board. Then ask in the **Ask** tab, or click the mic and talk to the professor.

### The Streamlit app (the graded chatbot), with no paid key

The Streamlit app runs on free components: **Groq** writes the answers, and an open embedding model (**nomic-embed-text-v1.5**, quantized, about 130 MB) runs inside the app through fastembed. You don't need an embedding API or a separate server.

```bash
cd backend
pip install -r requirements.txt
copy .env.example .env      # then paste a free key from console.groq.com as GROQ_API_KEY
streamlit run streamlit_app.py
```

The textbook dataset is already indexed in `backend/index/` (committed), so the app can answer straight away. To rebuild the index, delete that folder and click **Index the textbook dataset** in the sidebar.

**Hosted on Streamlit Community Cloud:** create the app from this repository with main file `backend/streamlit_app.py` and Python 3.12, then add `GROQ_API_KEY = "..."` under *Advanced settings → Secrets*.

The dataset in `backend/course_data/` is OpenStax *Precalculus 2e*, chapters 5–8 (CC BY-NC-SA 4.0), built by `backend/data_prep/build_dataset.py` from the publisher's source files. Two scripts reproduce the measurements:
- `python -m eval.retrieval_eval` covers chunk size and search method.
- `python -m eval.decline_eval` covers top-k and the similarity-threshold check.

The optional local embedding server path (llama.cpp, `RAG_EMBED_BASE_URL`) is still supported.

## Testing and error analysis

Unit tests cover chunking, BM25/RRF fusion, citation checking and refusals:

```bash
cd backend && python -m pytest -q
```

To evaluate the full pipeline on your dataset:

1. Index your documents.
2. Copy `backend/eval/questions.example.jsonl` to `backend/eval/questions.jsonl`. Write real questions, including questions your materials do **not** answer (`"answerable": false`).
3. Run `python -m eval.run_eval eval/questions.jsonl` from `backend/`.

The script writes `eval/results/<time>.csv` and `.json`. For each question it records whether the tutor answered or declined, whether the expected page was retrieved and cited, and whether any citation is unverified. Two columns are left blank for you to fill in by hand: `manual_correct` and `error_category`, using categories such as retrieval miss, wrong citation, hallucination or false refusal. Set `RAG_HYBRID=0` to rerun with semantic search only and compare.

Report only numbers that come from these runs.

## Hosting it online

[DEPLOY.md](DEPLOY.md) explains how to put both parts on Render with [`render.yaml`](render.yaml). The site is password-protected, and the API only accepts calls from the site.

## Configuration

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `OPENAI_API_KEY` | `backend/.env`, `frontend/.env.local` | — | Embeddings, grading and answers (backend); Realtime voice and visuals (frontend) |
| `GEMINI_API_KEY` | backend | — | Use Gemini instead of OpenAI for the RAG pipeline |
| `RAG_CHAT_MODEL` | backend | `gpt-4o-mini` / `gemini-3.5-flash-lite` | Model for grading, answering and quizzes |
| `RAG_EMBEDDING_MODEL` | backend | `text-embedding-3-small` / `gemini-embedding-001` | Embedding model; re-index after changing it |
| `RAG_HYBRID` | backend | `1` | `0` turns off BM25 and uses semantic search only |
| `RAG_API_URL` | frontend | `http://127.0.0.1:8000` | Where the Next.js proxy finds the backend |
| `RAG_API_TOKEN` | both | — | Shared secret between frontend and backend (set it when hosting) |
| `SITE_PASSWORD` | frontend | — | Password-protects the whole site (set it when hosting) |
| `ANTHROPIC_API_KEY` | backend | — | Use Claude Sonnet 5.5 for answers, lessons and study material (embeddings run in-app) |
| `RAG_SEED_DIR` | backend | — | Folder of course files indexed at startup, e.g. `course_data` |
| `RAG_DATA_DIR` | backend | `backend/data` | Where the index and uploads are stored |

See `frontend/README.md` for Trace's own settings (tldraw license, code-runner compilers). Trace's C/C++ cells use the macOS sandbox; on Windows, use the Python and JavaScript cells.

## Credits

See [CREDITS.md](CREDITS.md).
