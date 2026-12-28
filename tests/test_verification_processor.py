
import csv
import json

import pytest

from app.rag.metadata.verification_processor import (
    process_verified_chunks,
)


CSV_FIELDS = [
    "chunk_id",
    "source_file",
    "page_number",
    "text",
    "topic_tags",
    "review_required",
    "review_categories",
    "official_source_url",
    "academic_session",
    "verification_status",
    "verified_at",
    "verified_by",
    "verification_notes",
]


def make_chunk(chunk_id):
    return {
        "chunk_id": chunk_id,
        "text": f"Sample college information for {chunk_id}",
        "metadata": {
            "source_file": "sample.pdf",
            "page_number": 1,
            "validity_status": "unverified",
        },
    }



def make_review(chunk_id, status="pending"):
    verified = status in {
        "verified_current",
        "verified_historical",
    }

    return {
        "chunk_id": chunk_id,
        "source_file": "sample.pdf",
        "page_number": "1",
        "text": f"Sample college information for {chunk_id}",
        "topic_tags": '["admissions"]',
        "review_required": "False",
        "review_categories": "[]",
        "official_source_url": (
            "https://www.srgcmzn.com/admission.aspx"
            if verified else ""
        ),
        "academic_session": "2026-27" if verified else "",
        "verification_status": status,
        "verified_at": "2026-12-27" if verified else "",
        "verified_by": "Reviewer" if verified else "",
        "verification_notes": (
            "Checked against the official source."
            if verified or status == "rejected" else ""
        ),
    }



def write_inputs(tmp_path, chunks, reviews):
    chunks_path = tmp_path / "chunks.jsonl"
    queue_path = tmp_path / "queue.csv"

    with chunks_path.open("w", encoding="utf-8") as file:
        for chunk in chunks:
            file.write(json.dumps(chunk) + "\n")

    with queue_path.open(
        "w", encoding="utf-8", newline=""
    ) as file:
        writer = csv.DictWriter(file, fieldnames=CSV_FIELDS)
        writer.writeheader()
        writer.writerows(reviews)

    return chunks_path, queue_path


def run_processor(tmp_path, chunks, reviews):
    chunks_path, queue_path = write_inputs(
        tmp_path, chunks, reviews
    )

    return process_verified_chunks(
        chunks_path=chunks_path,
        queue_path=queue_path,
        output_path=tmp_path / "verified.jsonl",
        report_path=tmp_path / "report.json",
    )


def test_pending_chunks_are_excluded(tmp_path):
    report = run_processor(
        tmp_path,
        [make_chunk("chunk-1")],
        [make_review("chunk-1")],
    )

    assert report["verified_current"] == 0
    assert report["excluded_chunks"] == 1

    output = (tmp_path / "verified.jsonl").read_text()
    assert output == ""


def test_verified_current_chunk_is_included(tmp_path):
    report = run_processor(
        tmp_path,
        [make_chunk("chunk-1")],
        [make_review("chunk-1", "verified_current")],
    )

    records = [
        json.loads(line)
        for line in (tmp_path / "verified.jsonl").read_text().splitlines()
    ]

    assert report["verified_current"] == 1
    assert len(records) == 1
    assert records[0]["chunk_id"] == "chunk-1"
    assert records[0]["verification"]["status"] == "verified_current"
    assert records[0]["verification"]["verified_by"] == "Reviewer"


@pytest.mark.parametrize(
    "status",
    ["verified_historical", "rejected"],
)
def test_non_current_records_are_excluded(tmp_path, status):
    report = run_processor(
        tmp_path,
        [make_chunk("chunk-1")],
        [make_review("chunk-1", status)],
    )

    assert report["verified_current"] == 0
    assert report["excluded_chunks"] == 1


def test_missing_review_is_rejected(tmp_path):
    with pytest.raises(ValueError, match="Chunk/queue mismatch"):
        run_processor(
            tmp_path,
            [make_chunk("chunk-1")],
            [],
        )


def test_unknown_review_id_is_rejected(tmp_path):
    with pytest.raises(ValueError, match="Chunk/queue mismatch"):
        run_processor(
            tmp_path,
            [make_chunk("chunk-1")],
            [make_review("unknown-chunk")],
        )


def test_duplicate_chunk_ids_are_rejected(tmp_path):
    with pytest.raises(ValueError, match="Duplicate chunk ID"):
        run_processor(
            tmp_path,
            [make_chunk("chunk-1"), make_chunk("chunk-1")],
            [make_review("chunk-1")],
        )



def test_duplicate_review_ids_are_rejected(tmp_path):
    with pytest.raises(
        ValueError,
        match="Verification queue failed validation",
    ):
        run_processor(
            tmp_path,
            [make_chunk("chunk-1")],
            [
                make_review("chunk-1"),
                make_review("chunk-1"),
            ],
        )



def test_original_chunks_are_not_modified(tmp_path):
    original = make_chunk("chunk-1")
    original_copy = json.dumps(original, sort_keys=True)

    run_processor(
        tmp_path,
        [original],
        [make_review("chunk-1", "verified_current")],
    )

    assert json.dumps(original, sort_keys=True) == original_copy
