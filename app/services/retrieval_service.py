
class RetrievalService:
    """Retrieve trusted college information with source references."""

    def __init__(
        self,
        embedding_service,
        vector_store,
        top_k: int = 5,
    ):
        if top_k < 1:
            raise ValueError("top_k must be at least 1.")

        self.embedding_service = embedding_service
        self.vector_store = vector_store
        self.top_k = top_k

    def retrieve(self, question: str) -> dict:
        """Retrieve relevant, currently verified information."""

        if not isinstance(question, str) or not question.strip():
            raise ValueError("Question cannot be empty.")

        if self.vector_store.count() == 0:
            return self._empty_result()

        query_embedding = self.embedding_service.embed_text(
            question.strip()
        )

        matches = self.vector_store.search(
            query_embedding=query_embedding,
            top_k=self.top_k,
            exclude_flagged=True,
        )

        trusted_matches = []
        sources = []

        for match in matches:
            metadata = match.get("metadata", {})

            # Apply a second verification check before using a result.
            if metadata.get("verification_status") != "verified_current":
                continue

            source_url = metadata.get("official_source_url", "").strip()

            if not source_url:
                continue

            source = {
                "source_file": metadata.get("source_file", "unknown"),
                "page_number": metadata.get("page_number"),
                "source_url": source_url,
                "verified_at": metadata.get("verified_at", ""),
            }

            source_id = len(sources) + 1
            sources.append({
                "source_id": source_id,
                **source,
            })

            trusted_matches.append({
                "chunk_id": match["chunk_id"],
                "text": match["text"],
                "distance": match["distance"],
                "source_id": source_id,
            })

        if not trusted_matches:
            return self._empty_result()

        context_parts = []

        for result in trusted_matches:
            source = sources[result["source_id"] - 1]

            context_parts.append(
                f"[Source {result['source_id']}: "
                f"{source['source_file']}, "
                f"Page {source['page_number']}, "
                f"{source['source_url']}]\n"
                f"{result['text']}"
            )

        return {
            "status": "retrieved",
            "question": question.strip(),
            "context": "\n\n".join(context_parts),
            "results": trusted_matches,
            "sources": sources,
        }

    @staticmethod
    def _empty_result() -> dict:
        return {
            "status": "no_verified_information",
            "question": None,
            "context": "",
            "results": [],
            "sources": [],
        }
