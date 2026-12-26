
import json
from pathlib import Path

path = Path("data/processed/raw_documents.jsonl")

records = [
    json.loads(line)
    for line in path.read_text(encoding="utf-8").splitlines()
]

for record in records:
    text = record["text"]

    suspicious = ["â€¢", "â€™", "â€œ", "â€", "Ã"]

    found = [item for item in suspicious if item in text]

    if found:
        print(
            f"\nFile: {record['source_file']}"
            f"\nPage: {record['page_number']}"
            f"\nPossible encoding issue: {found}"
        )
        print("Sample:", repr(text[:500]))
