
import pytest

from app.services.retrieval_service import RetrievalService


class FakeEmbeddingService:
    def embed_text(self, text):
        return [0.1, 0.2, 0.3]


class FakeVectorStore:
    def __init__(self, count=1, matches=None):
        self._count = count
        self.matches = matches or []
        self.last_search_args = None

    def count(self):
        return self._count

    def search(self, **kwargs):
        self.last_search_args = kwargs
        return self.matches


def make_match(status="verified_current", source_url="https://www.srgcmzn.com/"):
    return {
        "chunk_id": "test-chunk-001",
        "text": "Sample verified college information.",
        "distance": 0.25,
        "metadata": {
            "verification_status": status,
            "official_source_url": source_url,
            "source_file": "sample.pdf",
            "page_number": 2,
            "verified_at": "2026-12-27",
        },
    }


def make_service(store):
    return RetrievalService(
        embedding_service=FakeEmbeddingService(),
        vector_store=store,
        top_k=5,
    )


def test_empty_collection_returns_no_verified_information():
    service = make_service(FakeVectorStore(count=0))

    result = service.retrieve("What courses are available?")

    assert result["status"] == "no_verified_information"
    assert result["context"] == ""
    assert result["results"] == []


def test_verified_result_is_retrieved_with_source():
    store = FakeVectorStore(matches=[make_match()])
    service = make_service(store)

    result = service.retrieve("What courses are available?")

    assert result["status"] == "retrieved"
    assert len(result["results"]) == 1
    assert result["sources"][0]["page_number"] == 2
    assert "sample.pdf" in result["context"]


def test_historical_result_is_excluded():
    store = FakeVectorStore(
        matches=[make_match(status="verified_historical")]
    )
    service = make_service(store)

    result = service.retrieve("What courses are available?")

    assert result["status"] == "no_verified_information"
    assert result["results"] == []


def test_result_without_source_url_is_excluded():
    store = FakeVectorStore(
        matches=[make_match(source_url="")]
    )
    service = make_service(store)

    result = service.retrieve("What courses are available?")

    assert result["status"] == "no_verified_information"


def test_search_uses_verified_filter():
    store = FakeVectorStore(matches=[make_match()])
    service = make_service(store)

    service.retrieve("Tell me about admissions.")

    assert store.last_search_args["exclude_flagged"] is True


def test_empty_question_is_rejected():
    service = make_service(FakeVectorStore())

    with pytest.raises(ValueError, match="Question cannot be empty"):
        service.retrieve("   ")


def test_invalid_top_k_is_rejected():
    with pytest.raises(ValueError, match="top_k"):
        RetrievalService(
            FakeEmbeddingService(),
            FakeVectorStore(),
            top_k=0,
        )
