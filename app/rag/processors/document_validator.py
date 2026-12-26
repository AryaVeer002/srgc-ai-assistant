
import re
from collections import Counter


def validate_documents(documents: list[dict]) -> dict:
    """Validate document records and report data-quality issues."""

    errors = []
    warnings = []
    seen_pages = Counter()
    seen_texts = Counter()

    required_fields = [
        "source_file",
        "page_number",
        "text",
    ]

    for index, document in enumerate(documents, start=1):

        # Check required fields.
        for field in required_fields:
            if field not in document:
                errors.append(
                    f"Record {index}: Missing field '{field}'."
                )

        if any(field not in document for field in required_fields):
            continue

        text = document["text"]

        if not isinstance(text, str):
            errors.append(f"Record {index}: Text must be a string.")
            continue

        if not text.strip():
            errors.append(f"Record {index}: Empty document text.")
            continue

        # Check page number.
        if not isinstance(document["page_number"], int) or document["page_number"] < 1:
            errors.append(f"Record {index}: Invalid page number.")

        # Check unusually short text.
        if len(text.strip()) < 100:
            warnings.append(
                f"Record {index}: Unusually short text."
            )

        # Detect duplicate source pages.
        page_key = (
            document["source_file"],
            document["page_number"],
        )
        seen_pages[page_key] += 1

        # Detect exact duplicate text.
        normalized_text = " ".join(text.casefold().split())
        seen_texts[normalized_text] += 1

        # Detect common text-encoding corruption patterns.
        if re.search(r"â€|Ã|ï¿½", text):
            warnings.append(
                f"Record {index}: Possible encoding issue."
            )

    duplicate_pages = [
        key for key, count in seen_pages.items() if count > 1
    ]

    duplicate_texts = [
        text for text, count in seen_texts.items() if count > 1
    ]

    if duplicate_pages:
        warnings.append(
            f"{len(duplicate_pages)} duplicate source-page entries found."
        )

    if duplicate_texts:
        warnings.append(
            f"{len(duplicate_texts)} records contain identical text."
        )

    return {
        "total_records": len(documents),
        "errors": errors,
        "warnings": warnings,
        "duplicate_pages": len(duplicate_pages),
        "duplicate_texts": len(duplicate_texts),
        "status": "passed" if not errors else "failed",
    }
