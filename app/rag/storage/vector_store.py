
import json
from pathlib import Path

import chromadb


class VectorStore:
    """Manage persistent document embeddings using ChromaDB."""

    def __init__(
        self,
        database_path: Path,
        collection_name: str = "srgc_knowledge",
    ):
        self.database_path = Path(database_path)
        self.database_path.mkdir(parents=True, exist_ok=True)

        self.client = chromadb.PersistentClient(
            path=str(self.database_path)
        )

        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"},
        )


    @staticmethod
    def _prepare_metadata(record: dict) -> dict:
        """Convert document and verification metadata for ChromaDB."""

        metadata = record.get("metadata", {})
        review = record.get("content_review", {})
        verification = record.get("verification", {})

        verification_status = verification.get("status", "unverified")

        validity_status = (
            "current"
            if verification_status == "verified_current"
            else metadata.get("validity_status", "unverified")
        )

        return {
            "source_file": record["source_file"],
            "page_number": record["page_number"],
            "start_index": record.get("start_index", 0),
            "validity_status": validity_status,
            "source_type": metadata.get("source_type", "unknown"),
            "entity_name": metadata.get("entity_name") or "unknown",
            "review_required": review.get("review_required", False),
            "topic_tags": json.dumps(review.get("topic_tags", [])),
            "review_categories": json.dumps(
                review.get("review_categories", [])
            ),
            "metadata_json": json.dumps(metadata, ensure_ascii=False),
            "content_review_json": json.dumps(
                review, ensure_ascii=False
            ),
            "verification_status": verification_status,
            "official_source_url": verification.get(
                "official_source_url", ""
            ),
            "verified_at": verification.get("verified_at", ""),
            "verified_by": verification.get("verified_by", ""),
            "verification_notes": verification.get(
                "verification_notes", ""
            ),
        }


    def index_records(self, records: list[dict]) -> int:
        """Insert or update embedded document chunks."""

        if not records:
            return 0

        ids = []
        documents = []
        embeddings = []
        metadatas = []

        for record in records:
            chunk_id = record.get("chunk_id")
            text = record.get("text")
            embedding = record.get("embedding")

            if not chunk_id or not isinstance(text, str) or not text.strip():
                raise ValueError("Each record needs a chunk_id and non-empty text.")

            if not isinstance(embedding, list) or not embedding:
                raise ValueError(f"Missing embedding for {chunk_id}.")

            ids.append(chunk_id)
            documents.append(text)
            embeddings.append(embedding)
            metadatas.append(self._prepare_metadata(record))

        self.collection.upsert(
            ids=ids,
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas,
        )

        return len(ids)

    def search(
        self,
        query_embedding: list[float],
        top_k: int = 5,
        exclude_flagged: bool = False,
    ) -> list[dict]:
        """Find similar chunks, optionally excluding flagged content."""

        if not query_embedding:
            raise ValueError("Query embedding cannot be empty.")

        if top_k < 1:
            raise ValueError("top_k must be at least 1.")

        if self.collection.count() == 0:
            return []

        query_args = {
            "query_embeddings": [query_embedding],
            "n_results": min(top_k, self.collection.count()),
            "include": ["documents", "metadatas", "distances"],
        }

        if exclude_flagged:
            query_args["where"] = {
                "$and": [
                    {"review_required": False},
                    {"validity_status": "current"},
                    {"verification_status": "verified_current"},
                ]
            }

        results = self.collection.query(**query_args)

        matches = []

        for index, chunk_id in enumerate(results["ids"][0]):
            matches.append({
                "chunk_id": chunk_id,
                "text": results["documents"][0][index],
                "metadata": results["metadatas"][0][index],
                "distance": results["distances"][0][index],
            })

        return matches


    def count(self) -> int:
        """Return the number of stored chunks."""
        return self.collection.count()
