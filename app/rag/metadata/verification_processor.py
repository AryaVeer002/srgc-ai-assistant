
import csv
import json
from collections import Counter
from pathlib import Path

from app.rag.metadata.verification_validator import (
    validate_verification_queue,
)


def _read_jsonl(path: Path) -> list[dict]:
    records = []

    with path.open("r", encoding="utf-8") as file:
        for line_number, line in enumerate(file, start=1):
            if not line.strip():
                continue

            try:
                record = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(
                    f"Invalid JSON on line {line_number}: {exc}"
                ) from exc

            if not isinstance(record, dict):
                raise ValueError(
                    f"Line {line_number} must contain a JSON object."
                )

            records.append(record)

    return records


def _read_verification_queue(path: Path) -> list[dict]:
    with path.open("r", encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def process_verified_chunks(
    chunks_path: Path,
    queue_path: Path,
    output_path: Path,
    report_path: Path,
) -> dict:
    # Validate the review queue before processing it.
    validation = validate_verification_queue(queue_path)

    if not validation["passed"]:
        raise ValueError(
            "Verification queue failed validation. "
            "Correct the CSV before processing."
        )

    chunks = _read_jsonl(chunks_path)
    queue = _read_verification_queue(queue_path)

    # Build lookup tables and reject duplicate IDs.
    chunk_lookup = {}

    for chunk in chunks:
        chunk_id = chunk.get("chunk_id")

        if not chunk_id:
            raise ValueError("A document chunk is missing chunk_id.")

        if chunk_id in chunk_lookup:
            raise ValueError(f"Duplicate chunk ID: {chunk_id}")

        chunk_lookup[chunk_id] = chunk

    queue_lookup = {}

    for row in queue:
        chunk_id = row.get("chunk_id", "").strip()

        if not chunk_id:
            raise ValueError("A verification row is missing chunk_id.")

        if chunk_id in queue_lookup:
            raise ValueError(
                f"Duplicate verification entry: {chunk_id}"
            )

        queue_lookup[chunk_id] = row

    # Require exact one-to-one coverage.
    missing_reviews = set(chunk_lookup) - set(queue_lookup)
    unknown_reviews = set(queue_lookup) - set(chunk_lookup)

    if missing_reviews or unknown_reviews:
        raise ValueError(
            "Chunk/queue mismatch. "
            f"Missing reviews: {len(missing_reviews)}; "
            f"unknown review IDs: {len(unknown_reviews)}."
        )

    verified_records = []
    status_counts = Counter()

    for chunk_id, chunk in chunk_lookup.items():
        review = queue_lookup[chunk_id]
        status = review["verification_status"].strip()

        status_counts[status] += 1

        # Only verified_current records enter the trusted dataset.
        if status != "verified_current":
            continue

        record = dict(chunk)

        record["verification"] = {
            "status": status,
            "official_source_url": review["official_source_url"].strip(),
            "verified_at": review["verified_at"].strip(),
            "verified_by": review["verified_by"].strip(),
            "verification_notes": review["verification_notes"].strip(),
        }

        verified_records.append(record)

    # Write only after all checks have passed.
    output_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.parent.mkdir(parents=True, exist_ok=True)

    with output_path.open("w", encoding="utf-8") as file:
        for record in verified_records:
            file.write(json.dumps(record, ensure_ascii=False) + "\n")

    report = {
        "total_chunks": len(chunks),
        "total_review_rows": len(queue),
        "verified_current": len(verified_records),
        "excluded_chunks": len(chunks) - len(verified_records),
        "status_counts": dict(status_counts),
        "output_file": str(output_path),
        "passed": True,
    }

    report_path.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8",
    )

    return report
