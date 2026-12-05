"""Two retrieval-only checks on the production setting (run after retrieval_eval).

1. Hybrid retrieval at the production top-k: where does the labelled section rank?
2. Could a similarity threshold alone decline unsupported questions? We find the
   best possible cut-off on the best-match semantic distance, chosen with
   hindsight on this same question set (an optimistic upper bound), and count
   its mistakes.

Usage:  python -m eval.decline_eval eval/questions.jsonl [index_dir]
Writes  eval/results/decline_check.json
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent


def main(questions_path: str, index_dir: str) -> dict:
    os.environ["RAG_DATA_DIR"] = index_dir
    from rag.vectorstore import TOP_K, retrieve_chunks, semantic_retrieve

    items = [json.loads(l) for l in Path(questions_path).read_text(encoding="utf-8").splitlines() if l.strip()]
    answerable = [q for q in items if q["answerable"]]

    ranks = {}
    for q in answerable:
        got = [c["metadata"]["source"] for c in retrieve_chunks(q["question"], TOP_K)]
        ranks[q["id"]] = next((i + 1 for i, s in enumerate(got) if s == q["expected_source"]), None)
    n = len(answerable)
    top = {
        "k": TOP_K,
        "hit@1": sum(r == 1 for r in ranks.values()) / n,
        "hit@3": sum(bool(r and r <= 3) for r in ranks.values()) / n,
        f"hit@{TOP_K}": sum(bool(r) for r in ranks.values()) / n,
        "not_first": {k: v for k, v in ranks.items() if v != 1},
    }

    dist = [(q["id"], q["answerable"], semantic_retrieve(q["question"], 1)[0]["distance"]) for q in items]
    best = None
    for t in sorted({d for _, _, d in dist}):
        false_refusals = sum(1 for _, a, d in dist if a and d > t)
        unsupported_answered = sum(1 for _, a, d in dist if not a and d <= t)
        errors = false_refusals + unsupported_answered
        if best is None or errors < best["errors"]:
            best = {"threshold": round(t, 3), "errors": errors, "false_refusals": false_refusals,
                    "unsupported_answered": unsupported_answered, "of": len(dist)}
    closest_unsupported = min(d for _, a, d in dist if not a)
    best["answerable_worse_than_closest_unsupported"] = sum(1 for _, a, d in dist if a and d >= closest_unsupported)

    report = {"production_top_k": top, "best_threshold": best, "distances": {i: round(d, 3) for i, _, d in dist}}
    out = BACKEND / "eval" / "results" / "decline_check.json"
    out.write_text(json.dumps(report, indent=1), encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k != "distances"}, indent=1))
    return report


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "eval/questions.jsonl",
         sys.argv[2] if len(sys.argv) > 2 else str(BACKEND / "eval" / "results" / "index_800_100"))
