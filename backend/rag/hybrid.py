"""Keyword (BM25) search and Reciprocal Rank Fusion for hybrid retrieval.

Semantic search finds chunks with similar meaning; BM25 finds chunks that share
exact terms (formulas, names, jargon). Their scores are on different scales, so
we fuse the two ranked lists by rank position (RRF) instead of by raw score.
"""

from __future__ import annotations

import math
import re
from collections import Counter
from typing import Any

TOKEN_PATTERN = re.compile(r"[a-z0-9]+")
STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how", "in",
    "is", "it", "of", "on", "or", "that", "the", "this", "to", "was", "what",
    "when", "where", "which", "who", "why", "with", "does", "do", "can",
}


def tokenize(text: str) -> list[str]:
    """Lowercase, split on non-alphanumerics and drop common stopwords."""
    return [t for t in TOKEN_PATTERN.findall(text.lower()) if t not in STOPWORDS]


class BM25Index:
    """A small Okapi BM25 index over chunk texts."""

    def __init__(self, documents: list[str], k1: float = 1.5, b: float = 0.75):
        self.k1 = k1
        self.b = b
        self.doc_tokens = [tokenize(doc) for doc in documents]
        self.doc_freqs = [Counter(tokens) for tokens in self.doc_tokens]
        self.doc_lengths = [len(tokens) for tokens in self.doc_tokens]
        self.avg_length = (sum(self.doc_lengths) / len(self.doc_lengths)) if documents else 0.0
        document_frequency: Counter[str] = Counter()
        for tokens in self.doc_tokens:
            document_frequency.update(set(tokens))
        total = len(documents)
        self.idf = {
            term: math.log(1 + (total - freq + 0.5) / (freq + 0.5))
            for term, freq in document_frequency.items()
        }

    def scores(self, query: str) -> list[float]:
        query_terms = tokenize(query)
        results: list[float] = []
        for freqs, length in zip(self.doc_freqs, self.doc_lengths):
            score = 0.0
            for term in query_terms:
                tf = freqs.get(term, 0)
                if not tf:
                    continue
                norm = tf + self.k1 * (1 - self.b + self.b * length / (self.avg_length or 1))
                score += self.idf.get(term, 0.0) * tf * (self.k1 + 1) / norm
            results.append(score)
        return results

    def top_k(self, query: str, k: int) -> list[int]:
        """Indexes of the k best-scoring documents that match at least one term."""
        scored = [(score, index) for index, score in enumerate(self.scores(query)) if score > 0]
        scored.sort(key=lambda item: (-item[0], item[1]))
        return [index for _, index in scored[:k]]


def reciprocal_rank_fusion(
    ranked_lists: list[list[str]],
    k: int = 60,
) -> list[tuple[str, float]]:
    """Fuse ranked ID lists: score(id) = sum over lists of 1 / (k + rank)."""
    fused: dict[str, float] = {}
    for ranked in ranked_lists:
        for rank, item_id in enumerate(ranked, start=1):
            fused[item_id] = fused.get(item_id, 0.0) + 1.0 / (k + rank)
    return sorted(fused.items(), key=lambda item: (-item[1], item[0]))


def fuse_chunks(
    semantic: list[dict[str, Any]],
    keyword: list[dict[str, Any]],
    limit: int,
) -> list[dict[str, Any]]:
    """Merge two retrieved-chunk lists with RRF, keeping each chunk once."""
    by_id: dict[str, dict[str, Any]] = {}
    for chunk in [*semantic, *keyword]:
        by_id.setdefault(chunk["id"], dict(chunk))
    fused = reciprocal_rank_fusion(
        [[chunk["id"] for chunk in semantic], [chunk["id"] for chunk in keyword]]
    )
    semantic_ids = {chunk["id"] for chunk in semantic}
    keyword_ids = {chunk["id"] for chunk in keyword}
    results: list[dict[str, Any]] = []
    for chunk_id, score in fused[:limit]:
        chunk = by_id[chunk_id]
        chunk["rrf_score"] = round(score, 6)
        chunk["matched_by"] = [
            name
            for name, ids in (("semantic", semantic_ids), ("keyword", keyword_ids))
            if chunk_id in ids
        ]
        results.append(chunk)
    return results
