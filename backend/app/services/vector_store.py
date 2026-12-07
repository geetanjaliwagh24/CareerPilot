"""
ChromaDB vector store service.

Collections:
  - "placement_docs"  : public notices, JDs, policies (all students can query)
  - "student_resumes" : private per-student resume chunks (access-controlled)

Each collection uses our local Sentence Transformer embeddings.
ChromaDB runs in persistent mode — data survives restarts.
"""
from __future__ import annotations
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings

from app.services.embedding_service import embed_texts, embed_query

# Persistent storage path — create this directory or mount a volume for production
CHROMA_PATH = "./chroma_data"

PUBLIC_COLLECTION = "placement_docs"
RESUME_COLLECTION = "student_resumes"

_client: Optional[chromadb.Client] = None


def get_chroma_client() -> chromadb.Client:
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(
            path=CHROMA_PATH,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
    return _client


def get_or_create_collection(collection_name: str) -> chromadb.Collection:
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"},
    )


# ---------------------------------------------------------------------------
# Indexing
# ---------------------------------------------------------------------------

def index_chunks(
    collection_name: str,
    chunks: List[str],
    chunk_ids: List[str],
    metadatas: List[Dict[str, Any]],
) -> None:
    """
    Embed `chunks` and upsert them into the given ChromaDB collection.

    Args:
        collection_name: target ChromaDB collection.
        chunks:          raw text strings (one per chunk).
        chunk_ids:       stable unique IDs (e.g. "doc_{doc_id}_chunk_{idx}").
        metadatas:       per-chunk metadata dicts (must be JSON-serialisable).
    """
    if not chunks:
        return

    collection = get_or_create_collection(collection_name)
    embeddings = embed_texts(chunks)

    # Upsert in batches of 100 to stay within ChromaDB memory limits
    batch_size = 100
    for i in range(0, len(chunks), batch_size):
        batch_slice = slice(i, i + batch_size)
        collection.upsert(
            ids=chunk_ids[batch_slice],
            documents=chunks[batch_slice],
            embeddings=embeddings[batch_slice],
            metadatas=metadatas[batch_slice],
        )


def delete_document_chunks(collection_name: str, document_id: int) -> None:
    """Remove all chunks belonging to a document from ChromaDB."""
    collection = get_or_create_collection(collection_name)
    collection.delete(where={"document_id": document_id})


# ---------------------------------------------------------------------------
# Retrieval
# ---------------------------------------------------------------------------

def retrieve(
    collection_name: str,
    query: str,
    n_results: int = 5,
    where: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    """
    Semantic search over a collection.

    Returns a list of dicts:
      {
        "id":       ChromaDB chunk ID,
        "text":     chunk text,
        "distance": cosine distance (lower = more similar),
        "metadata": dict,
      }
    """
    collection = get_or_create_collection(collection_name)
    query_embedding = embed_query(query)

    kwargs: Dict[str, Any] = {
        "query_embeddings": [query_embedding],
        "n_results": n_results,
        "include": ["documents", "distances", "metadatas"],
    }
    if where:
        kwargs["where"] = where

    results = collection.query(**kwargs)

    output: List[Dict[str, Any]] = []
    if not results["ids"]:
        return output

    for idx, chunk_id in enumerate(results["ids"][0]):
        output.append(
            {
                "id": chunk_id,
                "text": results["documents"][0][idx],
                "distance": results["distances"][0][idx],
                "metadata": results["metadatas"][0][idx] if results["metadatas"] else {},
            }
        )
    return output
