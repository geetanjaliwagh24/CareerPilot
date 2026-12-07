from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Boolean, Enum
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from app.db.base import Base


class DocumentTypeEnum(str, enum.Enum):
    RESUME = "resume"
    JOB_DESCRIPTION = "job_description"
    PLACEMENT_NOTICE = "placement_notice"
    POLICY = "policy"
    GENERAL = "general"


class DocumentStatusEnum(str, enum.Enum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    INDEXED = "indexed"
    FAILED = "failed"


class Document(Base):
    """Stores metadata for every uploaded file.
    File bytes live on disk (or S3 when configured).
    """
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)          # local path or S3 key
    file_size_bytes = Column(Integer, nullable=True)
    mime_type = Column(String, nullable=True)

    document_type = Column(Enum(DocumentTypeEnum), nullable=False, default=DocumentTypeEnum.GENERAL)
    status = Column(Enum(DocumentStatusEnum), nullable=False, default=DocumentStatusEnum.UPLOADED)
    error_message = Column(Text, nullable=True)

    # Owner — null means institution-level (visible to all students)
    owner_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    is_public = Column(Boolean, default=False)          # TNP-published notices / JDs

    chroma_collection = Column(String, nullable=True)   # which ChromaDB collection it lives in

    uploaded_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime, nullable=True)

    owner = relationship("User")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base):
    """One text chunk produced during document processing.
    The embedding vector itself lives in ChromaDB; this table stores metadata
    so we can join back to SQL for access-control and citation display.
    """
    __tablename__ = "document_chunks"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)       # 0-based order within the document
    chroma_id = Column(String, unique=True, nullable=False)  # ChromaDB doc ID
    text_preview = Column(Text, nullable=True)          # first 500 chars for UI display
    page_number = Column(Integer, nullable=True)

    document = relationship("Document", back_populates="chunks")
