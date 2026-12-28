import csv
import json
from datetime import date
from pathlib import Path
from urllib.parse import urlparse


REQUIRED_COLUMNS = {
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
}

VALID_STATUSES = {
    "pending",
    "verified_current",
    "verified_historical",
    "rejected",
}


def _is_valid_url(value: str) -> bool:
    """Check whether a value is an absolute HTTP or HTTPS URL."""
    try:
        parsed = urlparse(value)
        return (
            parsed.scheme in {"http", "https"}
            and bool(parsed.netloc)
        )
    except ValueError:
        return False


def _is_json_array(value: str) -> bool:
    """Check whether a CSV field contains a JSON array."""
    try:
        return isinstance(json.loads(value), list)
    except (json.JSONDecodeError, TypeError):
        return False


def _add_error(errors, row_number, chunk_id, field, message):
    errors.append({
        "row": row_number,
        "chunk_id": chunk_id,
        "field": field,
        "message": message,
    })


def validate_verification_queue(csv_path: Path) -> dict:
    """
    Validate a source verification CSV without modifying the file.

    Returns a structured report containing errors and warnings.
    """

    csv_path = Path(csv_path)

    if not csv_path.is_file():
        raise FileNotFoundError(
            f"Verification queue not found: {csv_path}"
        )

    errors = []
    warnings = []
    status_counts = {status: 0 for status in VALID_STATUSES}
    seen_chunk_ids = set()
    total_rows = 0

    with csv_path.open(
        "r",
        encoding="utf-8-sig",
        newline="",
    ) as file:

        reader = csv.DictReader(file)

        if not reader.fieldnames:
            raise ValueError("CSV file has no header.")

        missing_columns = REQUIRED_COLUMNS - set(reader.fieldnames)

        if missing_columns:
            return {
                "file": csv_path.name,
                "total_rows": 0,
                "valid_rows": 0,
                "error_count": len(missing_columns),
                "warning_count": 0,
                "errors": [
                    {
                        "row": 1,
                        "chunk_id": None,
                        "field": column,
                        "message": "Required column is missing.",
                    }
                    for column in sorted(missing_columns)
                ],
                "warnings": [],
                "status_counts": status_counts,
                "passed": False,
            }

        for row_number, row in enumerate(reader, start=2):
            total_rows += 1
            chunk_id = (row.get("chunk_id") or "").strip()

            # Required text fields
            for field in ("chunk_id", "source_file", "text"):
                if not (row.get(field) or "").strip():
                    _add_error(
                        errors,
                        row_number,
                        chunk_id or None,
                        field,
                        "Required field cannot be empty.",
                    )

            # Unique chunk IDs
            if chunk_id:
                if chunk_id in seen_chunk_ids:
                    _add_error(
                        errors,
                        row_number,
                        chunk_id,
                        "chunk_id",
                        "Duplicate chunk ID.",
                    )
                seen_chunk_ids.add(chunk_id)

            # Positive page number
            try:
                page_number = int(row.get("page_number", ""))
                if page_number < 1:
                    raise ValueError
            except (ValueError, TypeError):
                _add_error(
                    errors,
                    row_number,
                    chunk_id,
                    "page_number",
                    "Page number must be a positive integer.",
                )

            # JSON array fields
            for field in ("topic_tags", "review_categories"):
                value = (row.get(field) or "").strip()

                if not _is_json_array(value):
                    _add_error(
                        errors,
                        row_number,
                        chunk_id,
                        field,
                        "Field must contain a valid JSON array.",
                    )

            # Boolean field
            review_required = (
                row.get("review_required") or ""
            ).strip().lower()

            if review_required not in {"true", "false"}:
                _add_error(
                    errors,
                    row_number,
                    chunk_id,
                    "review_required",
                    "Value must be true or false.",
                )

            # Verification status
            status = (
                row.get("verification_status") or ""
            ).strip()

            if status not in VALID_STATUSES:
                _add_error(
                    errors,
                    row_number,
                    chunk_id,
                    "verification_status",
                    "Unknown verification status.",
                )
                continue

            status_counts[status] += 1

            source_url = (
                row.get("official_source_url") or ""
            ).strip()

            verified_at = (
                row.get("verified_at") or ""
            ).strip()

            verified_by = (
                row.get("verified_by") or ""
            ).strip()

            verification_notes = (
                row.get("verification_notes") or ""
            ).strip()

            # Validate source URL when supplied
            if source_url and not _is_valid_url(source_url):
                _add_error(
                    errors,
                    row_number,
                    chunk_id,
                    "official_source_url",
                    "Source URL must be an absolute HTTP or HTTPS URL.",
                )

            # Approved records need complete verification evidence
            if status in {"verified_current", "verified_historical"}:

                if not source_url:
                    _add_error(
                        errors,
                        row_number,
                        chunk_id,
                        "official_source_url",
                        "Verified records require an official source URL.",
                    )

                if not verified_at:
                    _add_error(
                        errors,
                        row_number,
                        chunk_id,
                        "verified_at",
                        "Verified records require a verification date.",
                    )
                else:
                    try:
                        date.fromisoformat(verified_at)
                    except ValueError:
                        _add_error(
                            errors,
                            row_number,
                            chunk_id,
                            "verified_at",
                            "Date must use YYYY-MM-DD format.",
                        )

                if not verified_by:
                    _add_error(
                        errors,
                        row_number,
                        chunk_id,
                        "verified_by",
                        "Verified records require a reviewer.",
                    )

                if not verification_notes:
                    _add_error(
                        errors,
                        row_number,
                        chunk_id,
                        "verification_notes",
                        "Verified records require verification notes.",
                    )

            # Rejected records need an explanation
            if status == "rejected" and not verification_notes:
                _add_error(
                    errors,
                    row_number,
                    chunk_id,
                    "verification_notes",
                    "Rejected records require an explanation.",
                )

            # Pending records should not appear approved
            if status == "pending" and (verified_at or verified_by):
                warnings.append({
                    "row": row_number,
                    "chunk_id": chunk_id,
                    "message": (
                        "Pending record contains verification details."
                    ),
                })

    error_count = len(errors)

    return {
        "file": csv_path.name,
        "total_rows": total_rows,
        "valid_rows": total_rows if error_count == 0 else None,
        "error_count": error_count,
        "warning_count": len(warnings),
        "errors": errors,
        "warnings": warnings,
        "status_counts": status_counts,
        "passed": error_count == 0,
    }