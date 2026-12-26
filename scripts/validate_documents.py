
import json
from pathlib import Path

from app.rag.processors.document_validator import validate_documents


PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "clean_documents.jsonl"
)

REPORT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "validation_report.json"
)


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"File not found: {INPUT_FILE}")

    with INPUT_FILE.open("r", encoding="utf-8") as file:
        documents = [
            json.loads(line)
            for line in file
            if line.strip()
        ]

    report = validate_documents(documents)

    REPORT_FILE.parent.mkdir(parents=True, exist_ok=True)

    with REPORT_FILE.open("w", encoding="utf-8") as file:
        json.dump(report, file, indent=4, ensure_ascii=False)

    print("\nDOCUMENT VALIDATION REPORT")
    print("=" * 40)
    print(f"Total records: {report['total_records']}")
    print(f"Status: {report['status'].upper()}")
    print(f"Errors: {len(report['errors'])}")
    print(f"Warnings: {len(report['warnings'])}")
    print(f"Duplicate pages: {report['duplicate_pages']}")
    print(f"Duplicate texts: {report['duplicate_texts']}")

    if report["errors"]:
        print("\nERROR DETAILS:")
        for error in report["errors"]:
            print(f"- {error}")

    if report["warnings"]:
        print("\nWARNING DETAILS:")
        for warning in report["warnings"]:
            print(f"- {warning}")

    print(f"\nReport saved: {REPORT_FILE}")


if __name__ == "__main__":
    main()
