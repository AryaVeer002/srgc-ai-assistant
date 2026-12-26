
import json
from pathlib import Path

from app.rag.processors.content_classifier import classify_content


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "metadata_documents.jsonl"
)

OUTPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "source_review.jsonl"
)


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"Input file not found: {INPUT_FILE}")

    total_records = 0
    flagged_records = 0
    category_counts = {}

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    with INPUT_FILE.open("r", encoding="utf-8") as source:
        with OUTPUT_FILE.open("w", encoding="utf-8") as destination:

            for line in source:
                if not line.strip():
                    continue

                document = json.loads(line)
                review = classify_content(document.get("text", ""))

                # Preserve the original document and add review results.
                reviewed_document = document.copy()
                reviewed_document["content_review"] = review

                destination.write(
                    json.dumps(
                        reviewed_document,
                        ensure_ascii=False,
                    ) + "\n"
                )

                total_records += 1

                if review["review_required"]:
                    flagged_records += 1

                for category in review["review_categories"]:
                    category_counts[category] = (
                        category_counts.get(category, 0) + 1
                    )

    print("\nSOURCE CONTENT REVIEW REPORT")
    print("=" * 45)
    print(f"Total records: {total_records}")
    print(f"Flagged records: {flagged_records}")
    print(f"Unflagged records: {total_records - flagged_records}")

    print("\nCATEGORY COUNTS")
    print("-" * 45)

    if category_counts:
        for category, count in sorted(category_counts.items()):
            print(f"{category}: {count}")
    else:
        print("No review categories detected.")

    print(f"\nOutput file: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
