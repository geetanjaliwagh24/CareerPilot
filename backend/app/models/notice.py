from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Enum, Boolean
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from app.db.base import Base

class NoticeStatusEnum(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class Notice(Base):
    __tablename__ = "notices"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    
    # Author tracking
    author_id = Column(Integer, ForeignKey("users.id"))
    
    status = Column(Enum(NoticeStatusEnum), default=NoticeStatusEnum.DRAFT)
    
    published_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Version tracking (simple implementation)
    version = Column(Integer, default=1)
    is_correction = Column(Boolean, default=False)

    author = relationship("User")
