
import json
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILES = [
    PROJECT_ROOT / "data" / "processed" / "raw_documents.jsonl",
    PROJECT_ROOT / "data" / "processed" / "clean_documents.jsonl",
]

SUSPICIOUS_PATTERNS = [
    "â€¢",
    "â€™",
    "â€œ",
    "â€",
    "Ã",
    "ï¿½",
]


def main():
    for input_file in INPUT_FILES:
        print(f"\nChecking: {input_file.name}")
        print("-" * 45)

        matches = 0

        with input_file.open("r", encoding="utf-8") as file:
            for line_number, line in enumerate(file, start=1):
                document = json.loads(line)
                text = document.get("text", "")

                found = [
                    pattern
                    for pattern in SUSPICIOUS_PATTERNS
                    if pattern in text
                ]

                if found:
                    matches += len(found)
                    print(
                        f"Page {document['page_number']} | "
                        f"Patterns: {found}"
                    )

        print(f"Total suspicious pattern matches: {matches}")


if __name__ == "__main__":
    main()
