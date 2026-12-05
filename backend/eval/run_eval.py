"""Run a labelled question set through the agentic RAG pipeline and score it.

Usage (from the backend folder, with documents already indexed):
    python -m eval.run_eval eval/questions.jsonl

Each JSONL line: id, type, question, answerable (bool), and for answerable
questions optionally expected_source, expected_pages, expected_keywords.
Writes eval/results/<timestamp>.csv and .json with per-question rows and a
summary. Every number comes from running the pipeline; nothing is estimated.
"""

from __future__ import annotations

import csv
import json
import sys
import time
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from rag.service import ask  # noqa: E402

RESULTS_DIR = Path(__file__).resolve().parent / "results"


def score_row(item: dict, result: dict) -> dict:
    answerable = bool(item.get("answerable", True))
    refused = result["refused"]
    citations = result["citations"]
    final_retrieved = result["trace"][-1]["retrieved"] if result["trace"] else []
    expected_source = item.get("expected_source")
    expected_pages = set(item.get("expected_pages") or [])

    def hit(entries) -> bool | None:
        if not expected_source:
            return None
        return any(
            e["source"] == expected_source and (not expected_pages or e["page"] in expected_pages)
            for e in entries
        )

    keywords = [k.lower() for k in item.get("expected_keywords") or []]
    answer_lower = result["answer"].lower()
    if answerable and not refused:
        outcome = "answered"
    elif answerable and refused:
        outcome = "false_refusal"
    elif not answerable and refused:
        outcome = "correct_refusal"
    else:
        outcome = "unsupported_answered"

    return {
        "id": item.get("id"),
        "type": item.get("type", ""),
        "question": item["question"],
        "answerable": answerable,
        "refused": refused,
        "outcome": outcome,
        "attempts": len(result["trace"]),
        "retrieval_hit": hit(final_retrieved),
        "citation_hit": hit(citations) if not refused else None,
        "citations": len(citations),
        "unverified_citations": sum(1 for c in citations if not c["verified"]),
        "keyword_coverage": (sum(k in answer_lower for k in keywords) / len(keywords)) if keywords and not refused else None,
        "latency_s": result["latency_s"],
        "answer": result["answer"],
        "manual_correct": "",  # fill in by hand: yes / partly / no
        "error_category": "",  # fill in by hand: retrieval_miss, wrong_citation, hallucination, false_refusal, ...
    }


def rate(values) -> float | None:
    values = [v for v in values if v is not None]
    return round(sum(bool(v) for v in values) / len(values), 4) if values else None


def summarize(rows: list[dict]) -> dict:
    answerable = [r for r in rows if r["answerable"]]
    unsupported = [r for r in rows if not r["answerable"]]
    return {
        "questions": len(rows),
        "answerable": len(answerable),
        "unsupported": len(unsupported),
        "refusal_accuracy_on_unsupported": rate(r["refused"] for r in unsupported),
        "false_refusal_rate_on_answerable": rate(r["refused"] for r in answerable),
        "retrieval_hit_rate": rate(r["retrieval_hit"] for r in answerable),
        "citation_hit_rate": rate(r["citation_hit"] for r in answerable),
        "answers_with_unverified_citations": sum(1 for r in rows if r["unverified_citations"]),
        "mean_keyword_coverage": (
            round(sum(v) / len(v), 4)
            if (v := [r["keyword_coverage"] for r in answerable if r["keyword_coverage"] is not None])
            else None
        ),
        "mean_latency_s": round(sum(r["latency_s"] for r in rows) / len(rows), 2) if rows else None,
    }


def main(path: str) -> None:
    items = [json.loads(line) for line in Path(path).read_text(encoding="utf-8").splitlines() if line.strip()]
    rows = []
    for item in items:
        started = time.perf_counter()
        result = ask(item["question"])
        result["latency_s"] = round(time.perf_counter() - started, 2)
        row = score_row(item, result)
        rows.append(row)
        print(f"{row['id']}: {row['outcome']} (attempts={row['attempts']}, citations={row['citations']})")

    summary = summarize(rows)
    RESULTS_DIR.mkdir(exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    with (RESULTS_DIR / f"{stamp}.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    (RESULTS_DIR / f"{stamp}.json").write_text(json.dumps({"summary": summary, "rows": rows}, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    print(f"Saved eval/results/{stamp}.csv and .json")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python -m eval.run_eval <questions.jsonl>")
    main(sys.argv[1])
