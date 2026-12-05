"""Retrieval-only experiment: which chunk size, search method and top-k find the right section?

No chat model is called, so this runs with only the local embedding server.
For each chunking configuration the dataset is indexed into its own Chroma
folder, then every answerable question is searched three ways (semantic only,
BM25 keyword only, hybrid RRF). A hit means the question's labelled source
section appears in the top-k results. For unanswerable questions we record
the best semantic distance, to see whether retrieval alone can spot them.

Usage (embedding server running, see README):
    python -m eval.retrieval_eval eval/questions.jsonl
"""

from __future__ import annotations

import importlib
import json
import os
import statistics
import sys
import time
from pathlib import Path

CONFIGS = [(800, 100), (1500, 200), (3000, 300)]
KS = [1, 3, 5, 8]
BACKEND = Path(__file__).resolve().parent.parent


def run(questions_path: str) -> dict:
    items = [json.loads(l) for l in Path(questions_path).read_text(encoding="utf-8").splitlines() if l.strip()]
    answerable = [q for q in items if q["answerable"]]
    unanswerable = [q for q in items if not q["answerable"]]
    report = {"questions": len(items), "configs": []}
    for size, overlap in CONFIGS:
        os.environ["RAG_DATA_DIR"] = str(BACKEND / "eval" / "results" / f"index_{size}_{overlap}")
        os.environ["RAG_CHUNK_SIZE"], os.environ["RAG_CHUNK_OVERLAP"] = str(size), str(overlap)
        import rag.config, rag.vectorstore, rag.dedup, rag.service
        for m in (rag.config, rag.dedup, rag.vectorstore, rag.service):
            importlib.reload(m)
        vs, service = rag.vectorstore, rag.service
        start = time.time()
        chunks = 0
        if vs.get_vectorstore().count() == 0:
            for f in sorted((BACKEND / "course_data").glob("Precalculus2e_*.md")):
                chunks += service.index_file(f)["chunks"]
        else:
            chunks = vs.get_vectorstore().count()
        index_seconds = round(time.time() - start, 1)
        methods = {
            "semantic": lambda q, k: vs.semantic_retrieve(q, k),
            "bm25": lambda q, k: vs.keyword_retrieve(q, k),
            "hybrid": lambda q, k: vs.retrieve_chunks(q, k),
        }
        result = {"chunk_size": size, "overlap": overlap, "chunks": chunks, "index_seconds": index_seconds, "methods": {}}
        per_question = {}
        for name, fn in methods.items():
            hits = {k: 0 for k in KS}
            rr = []
            for q in answerable:
                got = [c["metadata"]["source"] for c in fn(q["question"], max(KS))]
                rank = next((i + 1 for i, s in enumerate(got) if s == q["expected_source"]), None)
                rr.append(1 / rank if rank else 0)
                for k in KS:
                    hits[k] += bool(rank and rank <= k)
                per_question.setdefault(q["id"], {})[name] = rank
            n = len(answerable)
            result["methods"][name] = {
                **{f"hit@{k}": round(hits[k] / n, 3) for k in KS},
                "mrr": round(sum(rr) / n, 3),
            }
        top_ans = [vs.semantic_retrieve(q["question"], 1)[0]["distance"] for q in answerable]
        top_un = [vs.semantic_retrieve(q["question"], 1)[0]["distance"] for q in unanswerable]
        result["best_distance"] = {
            "answerable_median": round(statistics.median(top_ans), 3),
            "answerable_max": round(max(top_ans), 3),
            "unanswerable_median": round(statistics.median(top_un), 3),
            "unanswerable_min": round(min(top_un), 3),
            "unanswerable_detail": {q["id"]: round(d, 3) for q, d in zip(unanswerable, top_un)},
        }
        result["per_question_rank"] = per_question
        report["configs"].append(result)
        print(json.dumps({k: v for k, v in result.items() if k != "per_question_rank"}, indent=1, ensure_ascii=False), flush=True)
    out = BACKEND / "eval" / "results" / "retrieval_experiment.json"
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else "eval/questions.jsonl")
