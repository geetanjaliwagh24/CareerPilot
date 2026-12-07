"""
Document upload, listing, and RAG query endpoints.

Upload flow:
  POST /documents/upload  → saves file → triggers document_processor.process_document()

RAG query flow:
  POST /documents/query   → RAG retrieval + optional LLM answer

Access control:
  - Students may upload their own resume and query public docs
  - TNP users may upload public documents (JDs, notices, policies)
  - Students cannot access other students' resumes
"""
import os
import uuid
from pathlib import Path
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.session import get_db
from app.models.document import Document, DocumentTypeEnum, DocumentStatusEnum
from app.models.user import User, RoleEnum
from app.api.deps import get_current_active_user, get_current_tnp_user
from app.services import document_processor
from app.services.rag_service import retrieve_context, generate_answer
from app.services.vector_store import PUBLIC_COLLECTION, RESUME_COLLECTION

router = APIRouter()

UPLOAD_DIR = Path("./uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_MIME_TYPES = {
    "application/pdf",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


# ── Schemas ──────────────────────────────────────────────────────────────────

class DocumentResponse(BaseModel):
    id: int
    original_filename: str
    document_type: str
    status: str
    is_public: bool
    uploaded_at: datetime
    processed_at: Optional[datetime]

    class Config:
        from_attributes = True


class RAGQueryRequest(BaseModel):
    query: str
    collection: str = PUBLIC_COLLECTION      # or RESUME_COLLECTION
    n_results: int = 5


class RAGQueryResponse(BaseModel):
    answer: str
    sources: List[dict]
    grounded: bool


# ── Upload ────────────────────────────────────────────────────────────────────

@router.post("/upload", response_model=DocumentResponse, status_code=201)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    document_type: DocumentTypeEnum = Form(DocumentTypeEnum.GENERAL),
    is_public: bool = Form(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    # Students can only upload their own resume
    if current_user.role == RoleEnum.STUDENT:
        if document_type != DocumentTypeEnum.RESUME:
            raise HTTPException(status_code=403, detail="Students may only upload resumes")
        is_public = False

    # TNP must be logged in to upload public docs
    if is_public and current_user.role == RoleEnum.STUDENT:
        raise HTTPException(status_code=403, detail="Students cannot publish documents")

    # Size check
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds 10 MB limit")

    # Save file
    safe_name = f"{uuid.uuid4()}_{file.filename}"
    file_path = UPLOAD_DIR / safe_name
    file_path.write_bytes(content)

    # Persist metadata
    db_doc = Document(
        filename=safe_name,
        original_filename=file.filename or "unknown",
        file_path=str(file_path),
        file_size_bytes=len(content),
        mime_type=file.content_type,
        document_type=document_type,
        status=DocumentStatusEnum.UPLOADED,
        owner_user_id=current_user.id,
        is_public=is_public,
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)

    # Process in background (extract, chunk, embed, index)
    background_tasks.add_task(document_processor.process_document, db_doc.id, db)

    return db_doc


# ── List ─────────────────────────────────────────────────────────────────────

@router.get("/", response_model=List[DocumentResponse])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    query = db.query(Document)
    if current_user.role == RoleEnum.STUDENT:
        # Students see only their own uploads + public TNP docs
        query = query.filter(
            (Document.owner_user_id == current_user.id) | (Document.is_public == True)
        )
    return query.order_by(Document.uploaded_at.desc()).all()


@router.delete("/{document_id}", status_code=204)
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.owner_user_id != current_user.id and current_user.role == RoleEnum.STUDENT:
        raise HTTPException(status_code=403, detail="Access denied")

    # Remove from ChromaDB if indexed
    if doc.chroma_collection:
        from app.services.vector_store import delete_document_chunks
        delete_document_chunks(doc.chroma_collection, doc.id)

    # Remove file from disk
    try:
        Path(doc.file_path).unlink(missing_ok=True)
    except Exception:
        pass

    db.delete(doc)
    db.commit()


# ── RAG Query ─────────────────────────────────────────────────────────────────

@router.post("/query", response_model=RAGQueryResponse)
def rag_query(
    req: RAGQueryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    # Access control: students can only query their own resume collection
    owner_id = None
    if req.collection == RESUME_COLLECTION:
        owner_id = current_user.id

    chunks = retrieve_context(
        query=req.query,
        collection=req.collection,
        n_results=req.n_results,
        owner_user_id=owner_id,
    )
    result = generate_answer(req.query, chunks)
    return result
