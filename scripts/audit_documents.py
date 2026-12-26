
import json
from collections import Counter
from pathlib import Path
from hashlib import sha256


INPUT_FILE = Path("data/processed/raw_documents.jsonl")


def load_documents():
    with INPUT_FILE.open("r", encoding="utf-8") as file:
        return [json.loads(line) for line in file]


def normalize(text: str) -> str:
    return " ".join(text.lower().split())


def main():
    documents = load_documents()

    page_hashes = Counter()
    paragraph_hashes = Counter()
    version_stats = {}

    for document in documents:
        source = document["source_file"]
        text = normalize(document["text"])

        page_hash = sha256(text.encode("utf-8")).hexdigest()
        page_hashes[page_hash] += 1

        for paragraph in text.split("\n"):
            paragraph = paragraph.strip()

            if len(paragraph) > 40:
                paragraph_hash = sha256(
                    paragraph.encode("utf-8")
                ).hexdigest()
                paragraph_hashes[paragraph_hash] += 1

        version_stats.setdefault(source, {
            "pages": 0,
            "characters": 0,
            "short_pages": 0,
        })

        version_stats[source]["pages"] += 1
        version_stats[source]["characters"] += len(text)

        if len(text) < 100:
            version_stats[source]["short_pages"] += 1

    print("\nDOCUMENT AUDIT")
    print("=" * 40)

    print("Total pages:", len(documents))
    print("Duplicate pages:", sum(
        count - 1 for count in page_hashes.values() if count > 1
    ))
    print("Repeated paragraphs:", sum(
        count - 1 for count in paragraph_hashes.values() if count > 1
    ))

    print("\nVERSION STATISTICS")

    for source, stats in version_stats.items():
        print(f"\n{source}")
        print("Pages:", stats["pages"])
        print("Characters:", stats["characters"])
        print("Short pages:", stats["short_pages"])


if __name__ == "__main__":
    main()
