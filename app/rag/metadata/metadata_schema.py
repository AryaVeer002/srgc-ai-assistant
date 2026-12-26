
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class DocumentMetadata(BaseModel):
    """Structured source and institutional metadata for RAG documents."""

    model_config = ConfigDict(extra="forbid")

    # Source identification
    source_file: str = Field(min_length=1)
    page_number: int = Field(ge=1)
    source_type: Literal[
        "research_pdf",
        "official_pdf",
        "official_webpage",
        "other",
    ] = "research_pdf"

    source_url: str | None = None
    retrieved_at: date | None = None
    published_date: date | None = None

    # Institution and academic information
    institution_group: str | None = None
    entity_name: str | None = None
    entity_type: Literal[
        "group",
        "institution",
        "department",
        "programme",
        "campus",
        "general",
        "unknown",
    ] | None = None

    campus: str | None = None
    domain: str | None = None
    programme_name: str | None = None
    programme_level: str | None = None
    duration: str | None = None

    # Regulatory and academic information
    affiliation: str | None = None
    approval_body: str | None = None
    academic_session: str | None = None

    # Quality and verification
    confidence: float | None = Field(default=None, ge=0, le=1)
    validity_status: Literal[
        "current",
        "historical",
        "unverified",
        "needs_review",
    ] = "unverified"

    notes: str | None = None
