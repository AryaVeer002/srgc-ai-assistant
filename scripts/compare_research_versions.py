
import json
import re
from pathlib import Path
from difflib import SequenceMatcher

INPUT_FILE = Path("data/processed/raw_documents.jsonl")

VERSION_1 = "srgc_research_v1.pdf"
VERSION_2 = "srgc_research_v2.pdf"

SIMILARITY_THRESHOLD = 0.65


def load_documents() -> list[dict]:
    """Load extracted PDF pages from JSONL."""
    with INPUT_FILE.open("r", encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def normalize_text(text: str) -> str:
    """Normalize text for comparison without changing source files."""
    text = text.casefold()
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def calculate_similarity(text_a: str, text_b: str) -> float:
    """Calculate similarity between two normalized page texts."""
    return SequenceMatcher(
        None,
        normalize_text(text_a),
        normalize_text(text_b),
    ).ratio()


def compare_versions(documents: list[dict]) -> None:
    version_1_pages = [
        doc for doc in documents
        if doc["source_file"] == VERSION_1
    ]

    version_2_pages = [
        doc for doc in documents
        if doc["source_file"] == VERSION_2
    ]

    if not version_1_pages or not version_2_pages:
        raise ValueError("Both research PDF versions must be present.")

    comparisons = []

    for page_a in version_1_pages:
        for page_b in version_2_pages:
            similarity = calculate_similarity(
                page_a["text"],
                page_b["text"],
            )

            if similarity >= SIMILARITY_THRESHOLD:
                comparisons.append({
                    "v1_page": page_a["page_number"],
                    "v2_page": page_b["page_number"],
                    "similarity": round(similarity * 100, 2),
                })

    comparisons.sort(
        key=lambda item: item["similarity"],
        reverse=True,
    )

    print("\nRESEARCH VERSION COMPARISON")
    print("=" * 45)

    print(f"Version 1 pages: {len(version_1_pages)}")
    print(f"Version 2 pages: {len(version_2_pages)}")
    print(f"Similarity threshold: {SIMILARITY_THRESHOLD * 100:.0f}%")

    print("\nPOTENTIAL OVERLAPPING PAGES")
    print("-" * 45)

    if not comparisons:
        print("No strongly similar page pairs detected.")
    else:
        for item in comparisons:
            print(
                f"V1 Page {item['v1_page']:>2}  <->  "
                f"V2 Page {item['v2_page']:>2}  |  "
                f"Similarity: {item['similarity']}%"
            )

    output_file = Path("data/processed/version_comparison.json")

    output_file.parent.mkdir(parents=True, exist_ok=True)

    with output_file.open("w", encoding="utf-8") as file:
        json.dump(comparisons, file, indent=4, ensure_ascii=False)

    print("\nComparison completed.")
    print(f"Potential matches: {len(comparisons)}")
    print(f"Report saved: {output_file}")


def main():
    documents = load_documents()
    compare_versions(documents)


if __name__ == "__main__":
    main()
