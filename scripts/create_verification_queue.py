
import csv
import json
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "document_chunks.jsonl"
)

OUTPUT_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "source_verification_queue.csv"
)


def main():
    if not INPUT_FILE.is_file():
        raise FileNotFoundError(f"Input file not found: {INPUT_FILE}")

    # Never overwrite an existing review file.
    if OUTPUT_FILE.exists():
        raise FileExistsError(
            f"Review queue already exists: {OUTPUT_FILE}\n"
            "Rename or back it up before generating another queue."
        )

    with INPUT_FILE.open("r", encoding="utf-8") as file:
        records = [
            json.loads(line)
            for line in file
            if line.strip()
        ]

    fieldnames = [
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

    with OUTPUT_FILE.open(
        "w",
        encoding="utf-8-sig",
        newline="",
    ) as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()

        for record in records:
            metadata = record.get("metadata", {})
            review = record.get("content_review", {})

            writer.writerow({
                "chunk_id": record.get("chunk_id", ""),
                "source_file": record.get("source_file", ""),
                "page_number": record.get("page_number", ""),
                "text": record.get("text", ""),
                "topic_tags": json.dumps(
                    review.get("topic_tags", []),
                    ensure_ascii=False,
                ),
                "review_required": review.get("review_required", False),
                "review_categories": json.dumps(
                    review.get("review_categories", []),
                    ensure_ascii=False,
                ),
                "official_source_url": metadata.get("source_url") or "",
                "academic_session": metadata.get("academic_session") or "",
                "verification_status": "pending",
                "verified_at": "",
                "verified_by": "",
                "verification_notes": "",
            })

    print("\nSource verification queue created.")
    print(f"Total chunks: {len(records)}")
    print(f"Pending reviews: {len(records)}")
    print(f"Output: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
