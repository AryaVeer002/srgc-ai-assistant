import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.rag.metadata.verification_validator import (
    validate_verification_queue,
)

QUEUE_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "source_verification_queue.csv"
)


def main():
    report = validate_verification_queue(QUEUE_FILE)

    print(json.dumps(report, indent=2))

    if not report["passed"]:
        raise SystemExit("Verification queue validation failed.")

    print("\nVerification queue validation passed.")


if __name__ == "__main__":
    main()
