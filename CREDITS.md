# Credits

RAGtutor is built on two projects. Their owners gave permission to reuse their code in this repository.

| Part | Source | License |
|---|---|---|
| `backend/` agentic RAG pipeline and Streamlit UI | [vdeeplearning/agentic-rag-tutor](https://github.com/vdeeplearning/agentic-rag-tutor) | No license file upstream; reused with the owner's permission |
| `frontend/` whiteboard, voice professor, PDF and code tools | [saintade/trace](https://github.com/saintade/trace) | MIT, see `frontend/LICENSE` |

## Added in RAGtutor

- `backend/api.py`, `backend/rag/service.py`: HTTP API with resolved, verified citations
- `backend/rag/hybrid.py`: BM25 keyword search and Reciprocal Rank Fusion
- `backend/eval/`: evaluation script for refusals, retrieval and citations
- Tests in `backend/tests/test_hybrid.py` and `backend/tests/test_service.py`
- A fix so DOCX and TXT citations (no page numbers) are matched correctly
- `frontend/src/app/api/rag/`, `frontend/src/lib/rag-client.ts`: proxy and client for the backend
- `frontend/src/components/course-panel.tsx`: grounded Ask, Quiz and Library panel
- Voice-professor tools `ask_course_knowledge`, `list_course_documents` and `show_course_source`, plus grounding rules
- Automatic indexing of PDFs dropped on the board

Third-party dependency: tldraw is source-available and needs a license for production use. See https://tldraw.dev/community/license.
