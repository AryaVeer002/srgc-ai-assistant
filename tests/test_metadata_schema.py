
import pytest
from pydantic import ValidationError

from app.rag.metadata.metadata_schema import DocumentMetadata


def test_valid_metadata():
    metadata = DocumentMetadata(
        source_file="srgc_research_v2.pdf",
        page_number=3,
        source_type="research_pdf",
        retrieved_at="2026-12-26",
        institution_group="Shri Ram Group of Colleges",
        validity_status="unverified",
    )

    assert metadata.source_file == "srgc_research_v2.pdf"
    assert metadata.page_number == 3
    assert metadata.validity_status == "unverified"


def test_invalid_page_number():
    with pytest.raises(ValidationError):
        DocumentMetadata(
            source_file="research.pdf",
            page_number=0,
        )


def test_invalid_confidence():
    with pytest.raises(ValidationError):
        DocumentMetadata(
            source_file="research.pdf",
            page_number=1,
            confidence=1.5,
        )


def test_unknown_fields_are_rejected():
    with pytest.raises(ValidationError):
        DocumentMetadata(
            source_file="research.pdf",
            page_number=1,
            unknown_field="unexpected",
        )

import pytest
from pydantic import ValidationError

from app.rag.metadata.metadata_schema import DocumentMetadata


def test_valid_metadata():
    metadata = DocumentMetadata(
        source_file="srgc_research_v2.pdf",
        page_number=3,
        source_type="research_pdf",
        retrieved_at="2026-12-26",
        institution_group="Shri Ram Group of Colleges",
        validity_status="unverified",
    )

    assert metadata.source_file == "srgc_research_v2.pdf"
    assert metadata.page_number == 3
    assert metadata.validity_status == "unverified"


def test_invalid_page_number():
    with pytest.raises(ValidationError):
        DocumentMetadata(
            source_file="research.pdf",
            page_number=0,
        )


def test_invalid_confidence():
    with pytest.raises(ValidationError):
        DocumentMetadata(
            source_file="research.pdf",
            page_number=1,
            confidence=1.5,
        )


def test_unknown_fields_are_rejected():
    with pytest.raises(ValidationError):
        DocumentMetadata(
            source_file="research.pdf",
            page_number=1,
            unknown_field="unexpected",
        )
