
import json
from pathlib import Path

from app.rag.processors.text_cleaner import clean_text


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = PROJECT_ROOT / "data" / "processed" / "raw_documents.jsonl"

OUTPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "clean_documents.jsonl"
)


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"Input file not found: {INPUT_FILE}")

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    total_records = 0
    cleaned_records = 0
    empty_records = 0

    with INPUT_FILE.open("r", encoding="utf-8") as source:
        with OUTPUT_FILE.open("w", encoding="utf-8") as destination:

            for line in source:
                if not line.strip():
                    continue

                document = json.loads(line)
                total_records += 1

                original_text = document.get("text", "")
                cleaned = clean_text(original_text)

                if not cleaned:
                    empty_records += 1
                    continue

                document["text"] = cleaned
                document["char_count"] = len(cleaned)
                document["cleaning_status"] = "success"

                destination.write(
                    json.dumps(document, ensure_ascii=False) + "\n"
                )

                cleaned_records += 1

    print("\nDOCUMENT CLEANING REPORT")
    print("=" * 40)
    print(f"Total records: {total_records}")
    print(f"Cleaned records: {cleaned_records}")
    print(f"Empty records skipped: {empty_records}")
    print(f"Output file: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
