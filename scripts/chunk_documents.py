
import json
from pathlib import Path

from app.rag.processors.document_chunker import chunk_document


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "source_review.jsonl"
)

OUTPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "document_chunks.jsonl"
)


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"Input file not found: {INPUT_FILE}")

    total_documents = 0
    total_chunks = 0
    empty_documents = 0

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    with INPUT_FILE.open("r", encoding="utf-8") as source:
        with OUTPUT_FILE.open("w", encoding="utf-8") as destination:

            for line in source:
                if not line.strip():
                    continue

                document = json.loads(line)
                total_documents += 1

                chunks = chunk_document(document)

                if not chunks:
                    empty_documents += 1
                    continue

                for chunk in chunks:
                    destination.write(
                        json.dumps(
                            chunk,
                            ensure_ascii=False,
                        ) + "\n"
                    )

                total_chunks += len(chunks)

    print("\nDOCUMENT CHUNKING REPORT")
    print("=" * 40)
    print(f"Processed documents: {total_documents}")
    print(f"Generated chunks: {total_chunks}")
    print(f"Empty documents skipped: {empty_documents}")

    if total_chunks:
        print(
            f"Average chunks per document: "
            f"{total_chunks / total_documents:.2f}"
        )

    print(f"Output file: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
