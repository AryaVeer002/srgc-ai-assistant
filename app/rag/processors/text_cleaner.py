
import re
import unicodedata


def clean_text(text: str) -> str:
    """
    Clean extracted document text while preserving
    meaningful punctuation and Unicode characters.
    """

    if not isinstance(text, str):
        raise TypeError("Input text must be a string.")

    # Normalize Unicode representation.
    text = unicodedata.normalize("NFC", text)

    # Remove null characters.
    text = text.replace("\x00", "")

    # Remove unwanted control characters,
    # while preserving line breaks and tabs.
    text = "".join(
        char
        for char in text
        if unicodedata.category(char) != "Cc"
        or char in "\n\t"
    )

    # Normalize line endings.
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Remove unnecessary spaces and tabs.
    text = re.sub(r"[^\S\n]+", " ", text)

    # Remove excessive blank lines.
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()

