
import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.rag.metadata.verification_processor import (
    process_verified_chunks,
)

CHUNKS_FILE = (
    PROJECT_ROOT / "data" / "processed" / "document_chunks.jsonl"
)

QUEUE_FILE = (
    PROJECT_ROOT / "data" / "processed" / "source_verification_queue.csv"
)

OUTPUT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "verified_chunks.jsonl"
)

REPORT_FILE = (
    PROJECT_ROOT / "data" / "processed" / "verified_dataset_report.json"
)


def main():
    report = process_verified_chunks(
        chunks_path=CHUNKS_FILE,
        queue_path=QUEUE_FILE,
        output_path=OUTPUT_FILE,
        report_path=REPORT_FILE,
    )

    print(json.dumps(report, indent=2))
    print("\nVerified dataset processing completed.")


if __name__ == "__main__":
    main()
