
from sentence_transformers import SentenceTransformer


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIMENSION = 384


class EmbeddingService:
    """Generate text embeddings using Sentence Transformers."""

    def __init__(self, device: str = "cpu"):
        self.device = device

        self.model = SentenceTransformer(
            MODEL_NAME,
            device=self.device,
        )

        actual_dimension = self.model.get_embedding_dimension()

        if actual_dimension != EMBEDDING_DIMENSION:
            raise ValueError(
                f"Expected {EMBEDDING_DIMENSION} dimensions, "
                f"got {actual_dimension}"
            )

    def embed_text(self, text: str) -> list[float]:
        """Convert one text into a numerical vector."""

        if not isinstance(text, str) or not text.strip():
            raise ValueError("Input text cannot be empty.")

        vector = self.model.encode(
            text,
            normalize_embeddings=True,
            convert_to_numpy=True,
        )

        return vector.tolist()

    def embed_texts(
        self,
        texts: list[str],
        batch_size: int = 16,
    ) -> list[list[float]]:
        """Convert multiple texts into numerical vectors."""

        if not texts:
            return []

        if any(not isinstance(text, str) or not text.strip() for text in texts):
            raise ValueError("All input texts must be non-empty strings.")

        vectors = self.model.encode(
            texts,
            batch_size=batch_size,
            normalize_embeddings=True,
            convert_to_numpy=True,
            show_progress_bar=True,
        )

        return vectors.tolist()
