
import json

import pytest

from app.rag.storage.vector_store import VectorStore
from scripts.index_verified_vectors import load_verified_records


def make_verified_record():
    return {
        "chunk_id": "test-chunk-001",
        "text": "Sample verified admission information.",
        "source_file": "sample.pdf",
        "page_number": 1,
        "start_index": 0,
        "metadata": {
            "source_type": "official_webpage",
            "validity_status": "unverified",
            "entity_name": "SRGC",
        },
        "content_review": {
            "review_required": False,
            "topic_tags": ["admissions"],
            "review_categories": [],
        },
        "verification": {
            "status": "verified_current",
            "official_source_url": "https://www.srgcmzn.com/",
            "verified_at": "2026-12-27",
            "verified_by": "Test Reviewer",
            "verification_notes": "Sample verification evidence.",
        },
    }


def write_jsonl(path, records):
    with path.open("w", encoding="utf-8") as file:
        for record in records:
            file.write(json.dumps(record) + "\n")


def test_load_verified_record(tmp_path):
    path = tmp_path / "verified.jsonl"
    write_jsonl(path, [make_verified_record()])

    records = load_verified_records(path)

    assert len(records) == 1
    assert records[0]["chunk_id"] == "test-chunk-001"


def test_pending_record_is_rejected(tmp_path):
    path = tmp_path / "verified.jsonl"
    record = make_verified_record()
    record["verification"]["status"] = "pending"

    write_jsonl(path, [record])

    with pytest.raises(ValueError, match="Unapproved record"):
        load_verified_records(path)


def test_verification_metadata_is_preserved():
    metadata = VectorStore._prepare_metadata(
        make_verified_record()
    )

    assert metadata["verification_status"] == "verified_current"
    assert metadata["validity_status"] == "current"
    assert metadata["verified_by"] == "Test Reviewer"
    assert metadata["official_source_url"] == "https://www.srgcmzn.com/"


def test_verified_collection_is_separate(tmp_path):
    database_path = tmp_path / "chroma_db"

    original_store = VectorStore(
        database_path,
        collection_name="srgc_knowledge",
    )

    verified_store = VectorStore(
        database_path,
        collection_name="srgc_knowledge_verified",
    )

    record = make_verified_record()
    record["embedding"] = [0.1, 0.2, 0.3]

    verified_store.index_records([record])

    assert verified_store.count() == 1
    assert original_store.count() == 0
