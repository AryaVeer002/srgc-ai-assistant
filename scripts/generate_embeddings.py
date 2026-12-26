
import json
from pathlib import Path

from app.rag.embeddings.embedding_service import EmbeddingService


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "document_chunks.jsonl"
)

OUTPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "embeddings" / "document_embeddings.jsonl"
)

BATCH_SIZE = 16


def load_chunks() -> list[dict]:
    """Load document chunks from JSONL."""

    with INPUT_FILE.open("r", encoding="utf-8") as file:
        return [
            json.loads(line)
            for line in file
            if line.strip()
        ]


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"Input file not found: {INPUT_FILE}")

    chunks = load_chunks()

    if not chunks:
        raise ValueError("No document chunks found.")

    texts = [chunk["text"] for chunk in chunks]

    embedding_service = EmbeddingService(device="cpu")

    vectors = embedding_service.embed_texts(
        texts,
        batch_size=BATCH_SIZE,
    )

    if len(vectors) != len(chunks):
        raise ValueError("Embedding count does not match chunk count.")

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    with OUTPUT_FILE.open("w", encoding="utf-8") as file:
        for chunk, vector in zip(chunks, vectors):
            record = {
                "chunk_id": chunk["chunk_id"],
                "text": chunk["text"],
                "embedding": vector,
                "source_file": chunk["source_file"],
                "page_number": chunk["page_number"],
                "start_index": chunk["start_index"],
                "metadata": chunk["metadata"],
                "content_review": chunk["content_review"],
            }

            file.write(
                json.dumps(record, ensure_ascii=False) + "\n"
            )

    print("\nEMBEDDING GENERATION REPORT")
    print("=" * 45)
    print(f"Input chunks: {len(chunks)}")
    print(f"Generated vectors: {len(vectors)}")
    print(f"Vector dimensions: {len(vectors[0])}")
    print(f"Batch size: {BATCH_SIZE}")
    print(f"Device: CPU")
    print(f"Output file: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
