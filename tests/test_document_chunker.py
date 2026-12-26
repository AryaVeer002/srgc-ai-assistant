
from app.rag.processors.document_chunker import chunk_document


def sample_document():
    return {
        "source_file": "research.pdf",
        "source_path": "data/research.pdf",
        "page_number": 2,
        "text": (
            "SRGC provides academic programmes.\n\n"
            + ("Students can find programme information here. " * 60)
        ),
        "metadata": {
            "institution_group": "Shri Ram Group of Colleges",
            "validity_status": "unverified",
        },
        "content_review": {
            "review_required": False,
            "review_categories": [],
        },
    }


def test_chunk_document_returns_chunks():
    chunks = chunk_document(sample_document())

    assert len(chunks) > 1


def test_chunk_text_is_not_empty():
    chunks = chunk_document(sample_document())

    assert all(chunk["text"].strip() for chunk in chunks)


def test_chunk_preserves_source_information():
    chunks = chunk_document(sample_document())

    assert all(
        chunk["source_file"] == "research.pdf"
        and chunk["page_number"] == 2
        for chunk in chunks
    )


def test_chunk_preserves_metadata():
    chunks = chunk_document(sample_document())

    assert all(
        chunk["metadata"]["institution_group"]
        == "Shri Ram Group of Colleges"
        for chunk in chunks
    )


def test_chunk_has_unique_ids():
    chunks = chunk_document(sample_document())

    chunk_ids = [chunk["chunk_id"] for chunk in chunks]

    assert len(chunk_ids) == len(set(chunk_ids))


def test_empty_document_returns_no_chunks():
    document = sample_document()
    document["text"] = ""

    assert chunk_document(document) == []
