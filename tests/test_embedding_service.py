
import pytest

from app.rag.embeddings.embedding_service import (
    EmbeddingService,
    EMBEDDING_DIMENSION,
)


@pytest.fixture(scope="module")
def embedding_service():
    return EmbeddingService(device="cpu")


def test_model_dimension(embedding_service):
    assert (
        embedding_service.model.get_embedding_dimension()
        == EMBEDDING_DIMENSION
    )


def test_single_text_embedding(embedding_service):
    vector = embedding_service.embed_text(
        "What courses are available at SRGC?"
    )

    assert len(vector) == EMBEDDING_DIMENSION
    assert all(isinstance(value, float) for value in vector)


def test_batch_embeddings(embedding_service):
    texts = [
        "What courses are available?",
        "How can I apply for admission?",
    ]

    vectors = embedding_service.embed_texts(texts)

    assert len(vectors) == 2
    assert all(len(vector) == EMBEDDING_DIMENSION for vector in vectors)


def test_empty_text_rejected(embedding_service):
    with pytest.raises(ValueError):
        embedding_service.embed_text("")


def test_empty_batch_returns_empty_list(embedding_service):
    assert embedding_service.embed_texts([]) == []
