import csv

import pytest

from app.rag.metadata.verification_validator import (
    validate_verification_queue,
)


FIELDNAMES = [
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


def create_row(**overrides):
    row = {
        "chunk_id": "chunk_001",
        "source_file": "research.pdf",
        "page_number": "1",
        "text": "Sample college information.",
        "topic_tags": '["admissions"]',
        "review_required": "false",
        "review_categories": "[]",
        "official_source_url": "",
        "academic_session": "",
        "verification_status": "pending",
        "verified_at": "",
        "verified_by": "",
        "verification_notes": "",
    }

    row.update(overrides)
    return row


def write_csv(path, rows):
    with path.open(
        "w",
        encoding="utf-8-sig",
        newline="",
    ) as file:
        writer = csv.DictWriter(file, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(rows)


def test_valid_pending_queue(tmp_path):
    path = tmp_path / "queue.csv"
    write_csv(path, [create_row()])

    report = validate_verification_queue(path)

    assert report["passed"] is True
    assert report["total_rows"] == 1
    assert report["error_count"] == 0
    assert report["status_counts"]["pending"] == 1


def test_valid_current_record(tmp_path):
    path = tmp_path / "queue.csv"

    row = create_row(
        verification_status="verified_current",
        official_source_url="https://www.srgcmzn.com/",
        verified_at="2026-12-26",
        verified_by="reviewer",
        verification_notes="Confirmed against the official source.",
    )

    write_csv(path, [row])
    report = validate_verification_queue(path)

    assert report["passed"] is True
    assert report["status_counts"]["verified_current"] == 1


def test_invalid_page_number(tmp_path):
    path = tmp_path / "queue.csv"
    write_csv(path, [create_row(page_number="zero")])

    report = validate_verification_queue(path)

    assert report["passed"] is False
    assert any(
        error["field"] == "page_number"
        for error in report["errors"]
    )


def test_duplicate_chunk_ids(tmp_path):
    path = tmp_path / "queue.csv"

    write_csv(
        path,
        [
            create_row(),
            create_row(),
        ],
    )

    report = validate_verification_queue(path)

    assert report["passed"] is False
    assert any(
        error["message"] == "Duplicate chunk ID."
        for error in report["errors"]
    )


def test_verified_record_requires_evidence(tmp_path):
    path = tmp_path / "queue.csv"

    row = create_row(
        verification_status="verified_current"
    )

    write_csv(path, [row])
    report = validate_verification_queue(path)

    assert report["passed"] is False
    assert report["error_count"] >= 4


def test_invalid_json_array(tmp_path):
    path = tmp_path / "queue.csv"

    row = create_row(topic_tags="not-json")
    write_csv(path, [row])

    report = validate_verification_queue(path)

    assert report["passed"] is False
    assert any(
        error["field"] == "topic_tags"
        for error in report["errors"]
    )


def test_missing_file_raises_error(tmp_path):
    path = tmp_path / "missing.csv"

    with pytest.raises(FileNotFoundError):
        validate_verification_queue(path)


def test_original_csv_is_not_modified(tmp_path):
    path = tmp_path / "queue.csv"
    write_csv(path, [create_row()])

    original_content = path.read_bytes()

    validate_verification_queue(path)

    assert path.read_bytes() == original_content