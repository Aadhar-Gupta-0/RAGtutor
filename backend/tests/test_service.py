from rag import service
from rag.graph import NOT_FOUND_ANSWER
from rag.rag import _extract_citation_keys


def _chunk(source, page, chunk_id, text="evidence"):
    return {"text": text, "metadata": {"source": source, "page": page, "chunk_id": chunk_id}, "distance": 0.1}


def _fake_run(answer, chunks):
    def run(question, openai_api_key=None):
        return {
            "answer": answer,
            "trace": [{"attempt": 1, "query": question, "retrieved_chunks": chunks,
                       "decision": "answer", "reason": "ok", "rewritten_query": ""}],
        }
    return run


def test_ask_marks_citations_verified_only_when_retrieved(monkeypatch):
    chunks = [_chunk("econ.pdf", 4, 7, "Demand falls as price rises.")]
    answer = "Demand falls [econ.pdf, page 4, chunk 7]. Also [econ.pdf, page 9, chunk 1]."
    monkeypatch.setattr(service, "run_agentic_rag", _fake_run(answer, chunks))
    result = service.ask("law of demand?")
    assert result["refused"] is False
    verified = {(c["page"], c["chunk_id"]): c["verified"] for c in result["citations"]}
    assert verified == {(4, 7): True, (9, 1): False}


def test_ask_reports_refusal(monkeypatch):
    monkeypatch.setattr(service, "run_agentic_rag", _fake_run(NOT_FOUND_ANSWER, []))
    result = service.ask("who won the 1998 world cup?")
    assert result["refused"] is True and result["citations"] == []


def test_page_none_citations_match_docx_chunks():
    assert _extract_citation_keys("x [notes.docx, page None, chunk 2]") == {("notes.docx", "", 2)}
