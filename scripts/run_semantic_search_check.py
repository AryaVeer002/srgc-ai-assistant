
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.rag.embeddings.embedding_service import EmbeddingService
from app.rag.storage.vector_store import VectorStore


DATABASE_PATH = PROJECT_ROOT / "data" / "chroma_db"


def main():
    embedding_service = EmbeddingService(device="cpu")
    vector_store = VectorStore(DATABASE_PATH)

    question = "Which courses are available in computer science?"

    query_vector = embedding_service.embed_text(question)

    results = vector_store.search(
        query_embedding=query_vector,
        top_k=5,
        exclude_flagged=True,
    )

    print(f"\nQuestion: {question}")
    print(f"Results found: {len(results)}")

    for index, result in enumerate(results, start=1):
        metadata = result["metadata"]

        print(f"\n--- Result {index} ---")
        print(f"Source: {metadata['source_file']}")
        print(f"Page: {metadata['page_number']}")
        print(f"Distance: {result['distance']:.4f}")
        print(f"Review required: {metadata['review_required']}")
        print(f"Text:\n{result['text'][:700]}")


if __name__ == "__main__":
    main()
