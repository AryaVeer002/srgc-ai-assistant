
import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.rag.embeddings.embedding_service import EmbeddingService
from app.rag.storage.vector_store import VectorStore


DATABASE_PATH = PROJECT_ROOT / "data" / "chroma_db"

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "verified_chunks.jsonl"
)

REPORT_FILE = (
    PROJECT_ROOT / "data" / "processed"
    / "verified_indexing_report.json"
)

COLLECTION_NAME = "srgc_knowledge_verified"


def load_verified_records(path: Path) -> list[dict]:
    records = []

    if not path.exists():
        raise FileNotFoundError(f"Verified dataset not found: {path}")

    with path.open("r", encoding="utf-8") as file:
        for line_number, line in enumerate(file, start=1):
            if not line.strip():
                continue

            record = json.loads(line)
            verification = record.get("verification", {})

            if verification.get("status") != "verified_current":
                raise ValueError(
                    f"Unapproved record found on line {line_number}."
                )

            required_evidence = [
                "official_source_url",
                "verified_at",
                "verified_by",
                "verification_notes",
            ]

            if any(
                not str(verification.get(field, "")).strip()
                for field in required_evidence
            ):
                raise ValueError(
                    f"Incomplete verification evidence on line {line_number}."
                )

            if not record.get("chunk_id") or not record.get("text", "").strip():
                raise ValueError(
                    f"Invalid chunk data on line {line_number}."
                )

            records.append(record)

    chunk_ids = [record["chunk_id"] for record in records]

    if len(chunk_ids) != len(set(chunk_ids)):
        raise ValueError("Duplicate chunk IDs in verified dataset.")

    return records


def main():
    records = load_verified_records(INPUT_FILE)

    # Create or connect to the separate trusted collection.
    vector_store = VectorStore(
        database_path=DATABASE_PATH,
        collection_name=COLLECTION_NAME,
    )

    indexed_count = 0

    if records:
        embedding_service = EmbeddingService(device="cpu")

        texts = [record["text"] for record in records]
        embeddings = embedding_service.embed_texts(texts)

        for record, embedding in zip(records, embeddings):
            record["embedding"] = embedding

        indexed_count = vector_store.index_records(records)

    report = {
        "collection_name": COLLECTION_NAME,
        "input_records": len(records),
        "indexed_records": indexed_count,
        "collection_count": vector_store.count(),
        "database_path": str(DATABASE_PATH),
        "passed": True,
    }

    REPORT_FILE.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8",
    )

    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
