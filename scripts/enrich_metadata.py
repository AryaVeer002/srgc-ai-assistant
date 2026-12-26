
import json
from pathlib import Path
from datetime import date

from app.rag.metadata.metadata_schema import DocumentMetadata


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "clean_documents.jsonl"
)

OUTPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "metadata_documents.jsonl"
)

RETRIEVAL_DATE = date(2026, 12, 26)


def enrich_document(document: dict) -> dict:
    """Attach validated metadata to a document record."""

    metadata = DocumentMetadata(
        source_file=document["source_file"],
        page_number=document["page_number"],
        source_type="research_pdf",
        retrieved_at=RETRIEVAL_DATE,
        institution_group="Shri Ram Group of Colleges",
        validity_status="unverified",
        notes="Research document. Individual facts require source verification.",
    )

    enriched_document = document.copy()
    enriched_document["metadata"] = metadata.model_dump(mode="json")

    return enriched_document


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"Input file not found: {INPUT_FILE}")

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    total_records = 0

    with INPUT_FILE.open("r", encoding="utf-8") as source:
        with OUTPUT_FILE.open("w", encoding="utf-8") as destination:

            for line in source:
                if not line.strip():
                    continue

                document = json.loads(line)
                enriched = enrich_document(document)

                destination.write(
                    json.dumps(enriched, ensure_ascii=False) + "\n"
                )

                total_records += 1

    print("\nMETADATA ENRICHMENT REPORT")
    print("=" * 40)
    print(f"Processed records: {total_records}")
    print("Metadata validation: PASSED")
    print(f"Output file: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
