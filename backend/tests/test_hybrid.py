from rag.hybrid import BM25Index, fuse_chunks, reciprocal_rank_fusion, tokenize


def test_tokenize_drops_stopwords_and_case():
    assert tokenize("What is the Elasticity of Demand?") == ["elasticity", "demand"]


def test_bm25_prefers_documents_with_query_terms():
    index = BM25Index(["supply and demand curves", "photosynthesis in plants", "demand elasticity explained"])
    assert index.top_k("demand elasticity", 2) == [2, 0]
    assert index.top_k("quantum", 3) == []


def test_rrf_rewards_items_ranked_by_both_lists():
    fused = reciprocal_rank_fusion([["a", "b", "c"], ["c", "a"]])
    assert [item for item, _ in fused] == ["a", "c", "b"]


def test_fuse_chunks_deduplicates_and_records_matcher():
    semantic = [{"id": "x", "text": "1"}, {"id": "y", "text": "2"}]
    keyword = [{"id": "y", "text": "2"}, {"id": "z", "text": "3"}]
    fused = fuse_chunks(semantic, keyword, limit=3)
    assert [c["id"] for c in fused] == ["y", "x", "z"]
    assert fused[0]["matched_by"] == ["semantic", "keyword"]
