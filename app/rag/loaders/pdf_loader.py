
from pathlib import Path

import pymupdf


def extract_pdf_pages(pdf_path: Path) -> list[dict]:
    """Extract text from a PDF while preserving page-level metadata."""

    if not pdf_path.is_file():
        raise FileNotFoundError(f"PDF not found: {pdf_path}")

    documents = []

    with pymupdf.open(pdf_path) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text").strip()

            documents.append({
                "source_file": pdf_path.name,
                "source_path": str(pdf_path),
                "page_number": page_number,
                "text": text,
                "char_count": len(text),
                "extraction_status": (
                    "success" if text else "no_text"
                ),
            })

    return documents
