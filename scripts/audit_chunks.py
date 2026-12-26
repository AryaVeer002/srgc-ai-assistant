
import json
from collections import Counter
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "document_chunks.jsonl"
)

MIN_CHUNK_SIZE = 100
MAX_CHUNK_SIZE = 1000


def load_chunks():
    with INPUT_FILE.open("r", encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def main():
    chunks = load_chunks()

    lengths = [len(chunk["text"]) for chunk in chunks]

    short_chunks = [
        chunk for chunk in chunks
        if len(chunk["text"]) < MIN_CHUNK_SIZE
    ]

    oversized_chunks = [
        chunk for chunk in chunks
        if len(chunk["text"]) > MAX_CHUNK_SIZE
    ]

    source_counts = Counter(
        chunk["source_file"] for chunk in chunks
    )

    missing_metadata = [
        chunk for chunk in chunks
        if not chunk.get("metadata")
        or not chunk.get("source_file")
        or not chunk.get("page_number")
    ]

    print("\nCHUNK QUALITY AUDIT")
    print("=" * 45)

    print(f"Total chunks: {len(chunks)}")
    print(f"Minimum length: {min(lengths)}")
    print(f"Maximum length: {max(lengths)}")
    print(f"Average length: {sum(lengths) / len(lengths):.2f}")

    print(f"\nShort chunks (< {MIN_CHUNK_SIZE}): {len(short_chunks)}")
    print(f"Oversized chunks (> {MAX_CHUNK_SIZE}): {len(oversized_chunks)}")
    print(f"Missing source metadata: {len(missing_metadata)}")

    print("\nCHUNKS PER SOURCE")
    print("-" * 45)

    for source, count in sorted(source_counts.items()):
        print(f"{source}: {count}")

    print("\nSHORT CHUNK DETAILS")
    for chunk in short_chunks[:10]:
        print(
            f"{chunk['chunk_id']} | "
            f"Length: {len(chunk['text'])}"
        )

    print("\nAUDIT COMPLETED")


if __name__ == "__main__":
    main()

import json
from collections import Counter
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "document_chunks.jsonl"
)

MIN_CHUNK_SIZE = 100
MAX_CHUNK_SIZE = 1000


def load_chunks():
    with INPUT_FILE.open("r", encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def main():
    chunks = load_chunks()

    lengths = [len(chunk["text"]) for chunk in chunks]

    short_chunks = [
        chunk for chunk in chunks
        if len(chunk["text"]) < MIN_CHUNK_SIZE
    ]

    oversized_chunks = [
        chunk for chunk in chunks
        if len(chunk["text"]) > MAX_CHUNK_SIZE
    ]

    source_counts = Counter(
        chunk["source_file"] for chunk in chunks
    )

    missing_metadata = [
        chunk for chunk in chunks
        if not chunk.get("metadata")
        or not chunk.get("source_file")
        or not chunk.get("page_number")
    ]

    print("\nCHUNK QUALITY AUDIT")
    print("=" * 45)

    print(f"Total chunks: {len(chunks)}")
    print(f"Minimum length: {min(lengths)}")
    print(f"Maximum length: {max(lengths)}")
    print(f"Average length: {sum(lengths) / len(lengths):.2f}")

    print(f"\nShort chunks (< {MIN_CHUNK_SIZE}): {len(short_chunks)}")
    print(f"Oversized chunks (> {MAX_CHUNK_SIZE}): {len(oversized_chunks)}")
    print(f"Missing source metadata: {len(missing_metadata)}")

    print("\nCHUNKS PER SOURCE")
    print("-" * 45)

    for source, count in sorted(source_counts.items()):
        print(f"{source}: {count}")

    print("\nSHORT CHUNK DETAILS")
    for chunk in short_chunks[:10]:
        print(
            f"{chunk['chunk_id']} | "
            f"Length: {len(chunk['text'])}"
        )

    print("\nAUDIT COMPLETED")


if __name__ == "__main__":
    main()
