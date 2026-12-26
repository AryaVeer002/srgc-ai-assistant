
import json
from pathlib import Path

from app.rag.loaders.pdf_loader import extract_pdf_pages


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = PROJECT_ROOT / "data" / "documents" / "research"
OUTPUT_DIR = PROJECT_ROOT / "data" / "processed"

OUTPUT_FILE = OUTPUT_DIR / "raw_documents.jsonl"


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    pdf_files = sorted(SOURCE_DIR.glob("*.pdf"))

    if not pdf_files:
        raise FileNotFoundError(
            f"No PDF files found in {SOURCE_DIR}"
        )

    all_documents = []

    for pdf_path in pdf_files:
        documents = extract_pdf_pages(pdf_path)
        all_documents.extend(documents)

        print(
            f"Processed: {pdf_path.name} | "
            f"Pages: {len(documents)}"
        )

    with OUTPUT_FILE.open("w", encoding="utf-8") as file:
        for document in all_documents:
            file.write(
                json.dumps(document, ensure_ascii=False) + "\n"
            )

    empty_pages = sum(
        doc["extraction_status"] == "no_text"
        for doc in all_documents
    )

    print("\nExtraction completed.")
    print(f"Total PDFs: {len(pdf_files)}")
    print(f"Total pages: {len(all_documents)}")
    print(f"Pages without text: {empty_pages}")
    print(f"Output: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
