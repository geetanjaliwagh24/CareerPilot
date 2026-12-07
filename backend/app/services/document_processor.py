"""
Document processing pipeline.

Called after a file is saved to disk. Orchestrates:
  1. Text extraction
  2. Chunking
  3. Embedding + ChromaDB indexing
  4. Saving DocumentChunk rows to PostgreSQL
  5. Updating Document.status

This is intentionally synchronous. For large files, move it to a
Celery/Redis background task (the RedisQueue from Phase 5 can dispatch it).
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session

from app.models.document import Document, DocumentChunk, DocumentStatusEnum, DocumentTypeEnum
from app.services.text_extraction import extract_text
from app.services.chunking import chunk_text
from app.services.vector_store import index_chunks, delete_document_chunks, PUBLIC_COLLECTION, RESUME_COLLECTION


def _collection_for(doc_type: DocumentTypeEnum) -> str:
    if doc_type == DocumentTypeEnum.RESUME:
        return RESUME_COLLECTION
    return PUBLIC_COLLECTION


def process_document(document_id: int, db: Session) -> None:
    """
    Full pipeline: extract → chunk → embed → index → persist metadata.
    Updates Document.status to INDEXED or FAILED.
    """
    doc: Optional[Document] = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        return

    doc.status = DocumentStatusEnum.PROCESSING
    db.commit()

    try:
        # 1. Extract text
        raw_text = extract_text(doc.file_path, doc.mime_type or "")
        if not raw_text.strip():
            raise ValueError("No text could be extracted from the document.")

        # 2. Chunk
        chunks = chunk_text(raw_text, chunk_size=500, overlap=100)

        # 3. Build IDs and metadata for ChromaDB
        collection = _collection_for(doc.document_type)
        chunk_ids = [f"doc_{doc.id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [
            {
                "document_id": doc.id,
                "document_type": doc.document_type.value,
                "owner_user_id": doc.owner_user_id or -1,
                "is_public": doc.is_public,
                "chunk_index": i,
                "filename": doc.original_filename,
            }
            for i in range(len(chunks))
        ]

        # 4. Index in ChromaDB (handles embedding internally)
        index_chunks(collection, chunks, chunk_ids, metadatas)

        # 5. Persist chunk metadata in PostgreSQL (for citations)
        # Remove old chunks first in case of re-processing
        db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).delete()
        for i, chunk_text_content in enumerate(chunks):
            db_chunk = DocumentChunk(
                document_id=doc.id,
                chunk_index=i,
                chroma_id=chunk_ids[i],
                text_preview=chunk_text_content[:500],
            )
            db.add(db_chunk)

        # 6. Mark document as indexed
        doc.status = DocumentStatusEnum.INDEXED
        doc.chroma_collection = collection
        doc.processed_at = datetime.utcnow()
        db.commit()

    except Exception as exc:
        db.rollback()
        doc.status = DocumentStatusEnum.FAILED
        doc.error_message = str(exc)[:1000]
        db.commit()
        raise
