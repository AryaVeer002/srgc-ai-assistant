
import json
import sys
from pathlib import Path

# Add the project root to Python's import path.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.rag.storage.vector_store import VectorStore


INPUT_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "embeddings"
    / "document_embeddings.jsonl"
)

DATABASE_PATH = PROJECT_ROOT / "data" / "chroma_db"


def main():
    if not INPUT_FILE.is_file():
        raise FileNotFoundError(f"Embedding file not found: {INPUT_FILE}")

    with INPUT_FILE.open("r", encoding="utf-8") as file:
        records = [
            json.loads(line)
            for line in file
            if line.strip()
        ]

    vector_store = VectorStore(DATABASE_PATH)
    indexed_count = vector_store.index_records(records)

    print("\nVector indexing completed.")
    print(f"Input records: {len(records)}")
    print(f"Indexed records: {indexed_count}")
    print(f"Database count: {vector_store.count()}")
    print(f"Database location: {DATABASE_PATH}")


if __name__ == "__main__":
    main()
