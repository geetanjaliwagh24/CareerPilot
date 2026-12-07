from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Enum
from datetime import datetime
import enum
from app.db.base import Base

class ApplicationStatusEnum(str, enum.Enum):
    APPLIED = "applied"
    UNDER_REVIEW = "under_review"
    ASSESSMENT_SCHEDULED = "assessment_scheduled"
    INTERVIEW_SCHEDULED = "interview_scheduled"
    SELECTED = "selected"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"

class ApplicationStatusHistory(Base):
    """Tracks every status transition for an application — provides full audit trail."""
    __tablename__ = "application_status_history"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=False)
    old_status = Column(Enum(ApplicationStatusEnum), nullable=True)  # null on first entry
    new_status = Column(Enum(ApplicationStatusEnum), nullable=False)
    changed_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reason = Column(Text, nullable=True)
    changed_at = Column(DateTime, default=datetime.utcnow, nullable=False)
