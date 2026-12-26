
import re


TOPIC_PATTERNS = {
    "admissions": [
        r"\badmission\b",
        r"\beligibility\b",
        r"\bcounselling\b",
        r"\bentrance examination\b",
    ],
    "fees_and_finance": [
        r"\bfees?\b",
        r"\btuition\b",
        r"\bscholarships?\b",
        r"\beducation loans?\b",
        r"\brefund\b",
    ],
    "placements": [
        r"\bplacement\b",
        r"\bpackage\b",
        r"\bhighest salary\b",
        r"\baverage salary\b",
        r"\brecruiter\b",
    ],
    "regulatory_information": [
        r"\bAICTE\b",
        r"\bPCI\b",
        r"\bNCTE\b",
        r"\bNAAC\b",
        r"\bUGC\b",
        r"\baffiliat(?:ed|ion)\b",
        r"\bapproval\b",
        r"\bautonomous\b",
    ],
    "collaborations": [
        r"\bcollaboration\b",
        r"\bMOU\b",
        r"\bmemorandum of understanding\b",
        r"\bpartner(?:ship)?\b",
    ],
}

REVIEW_PATTERNS = {
    "historical_admission_reference": [
        r"\bUPSEE\b",
        r"\bAIEEE\b",
        r"\bUPTU\b",
    ],
    "session_specific_information": [
        r"\b20\d{2}\s*[-–/]\s*\d{2,4}\b",
    ],
    "possible_prompt_injection": [
        r"\bignore (?:all )?(?:previous|prior) instructions\b",
        r"\bsystem prompt\b",
        r"\bdeveloper message\b",
        r"\bact as an AI\b",
        r"\breveal (?:the )?(?:system|hidden) prompt\b",
    ],
}


def find_matches(text: str, patterns: dict) -> dict:
    """Find matching terms and preserve their surrounding context."""

    results = {}

    for category, expressions in patterns.items():
        snippets = []

        for expression in expressions:
            for match in re.finditer(
                expression,
                text,
                flags=re.IGNORECASE,
            ):
                start = max(0, match.start() - 70)
                end = min(len(text), match.end() + 70)

                snippets.append({
                    "matched_term": match.group(0),
                    "context": text[start:end].replace("\n", " ").strip(),
                })

        if snippets:
            results[category] = snippets

    return results


def classify_content(text: str) -> dict:
    """Tag document topics and flag specific review indicators."""

    if not isinstance(text, str):
        raise TypeError("Document text must be a string.")

    topic_matches = find_matches(text, TOPIC_PATTERNS)
    review_matches = find_matches(text, REVIEW_PATTERNS)

    return {
        "topic_tags": sorted(topic_matches.keys()),
        "topic_evidence": topic_matches,
        "review_required": bool(review_matches),
        "review_categories": sorted(review_matches.keys()),
        "review_evidence": review_matches,
    }
