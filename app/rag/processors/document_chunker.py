
from langchain_text_splitters import RecursiveCharacterTextSplitter


CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150


def create_text_splitter() -> RecursiveCharacterTextSplitter:
    """Create a reusable recursive text splitter."""

    return RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        length_function=len,
        separators=[
            "\n\n",
            "\n",
            " ",
            "",
        ],
        add_start_index=True,
        strip_whitespace=True,
    )


def chunk_document(document: dict) -> list[dict]:
    """
    Split one page-level document into chunks.

    Each chunk retains its source and metadata.
    """

    text = document.get("text", "")

    if not isinstance(text, str) or not text.strip():
        return []

    splitter = create_text_splitter()

    source_metadata = {
        "source_file": document["source_file"],
        "source_path": document.get("source_path"),
        "page_number": document["page_number"],
        "metadata": document.get("metadata", {}),
        "content_review": document.get("content_review", {}),
    }

    split_documents = splitter.create_documents(
        texts=[text],
        metadatas=[source_metadata],
    )

    chunks = []

    for index, split_document in enumerate(split_documents, start=1):
        chunk = {
            "chunk_id": (
                f"{document['source_file']}_"
                f"page_{document['page_number']}_"
                f"chunk_{index}"
            ),
            "chunk_index": index,
            "text": split_document.page_content,
            "start_index": split_document.metadata.get("start_index"),
            **split_document.metadata,
        }

        chunks.append(chunk)

    return chunks
