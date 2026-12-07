"""
RAG (Retrieval-Augmented Generation) service.

Retrieves relevant document chunks from ChromaDB, builds a grounded prompt,
calls the LLM, and returns the answer with source citations.

LLM call is optional — if OPENAI_API_KEY is not set, the service returns
retrieved chunks only (safe for offline dev/testing).
"""
from __future__ import annotations
import os
from typing import List, Dict, Any, Optional

from app.services.vector_store import retrieve, PUBLIC_COLLECTION, RESUME_COLLECTION


# ---------------------------------------------------------------------------
# Retrieval
# ---------------------------------------------------------------------------

def retrieve_context(
    query: str,
    collection: str = PUBLIC_COLLECTION,
    n_results: int = 5,
    owner_user_id: Optional[int] = None,
) -> List[Dict[str, Any]]:
    """
    Retrieve the top-N relevant chunks for a query.
    For resume collection, filter by owner_user_id to enforce access control.
    """
    where: Optional[Dict[str, Any]] = None
    if collection == RESUME_COLLECTION and owner_user_id is not None:
        where = {"owner_user_id": owner_user_id}

    return retrieve(collection, query, n_results=n_results, where=where)


# ---------------------------------------------------------------------------
# Generation
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """You are PlaceSync, an AI assistant for a campus placement system.
Answer questions using ONLY the provided context documents.
If the answer is not in the context, say "I don't have that information in the approved documents."
Always cite the document source (filename) at the end of your answer.
Do not make up company names, salaries, deadlines, or eligibility criteria.
"""


def generate_answer(
    query: str,
    context_chunks: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Build a grounded prompt from context chunks and call the LLM.
    Returns {"answer": str, "sources": list, "grounded": bool}

    If OPENAI_API_KEY is not set, returns retrieved text without LLM call.
    """
    if not context_chunks:
        return {
            "answer": "I couldn't find relevant information in the approved documents.",
            "sources": [],
            "grounded": False,
        }

    # Build context string with citation markers
    context_parts: List[str] = []
    sources: List[Dict[str, Any]] = []
    for i, chunk in enumerate(context_chunks):
        source_label = f"[Source {i+1}]"
        filename = chunk.get("metadata", {}).get("filename", "Unknown document")
        context_parts.append(f"{source_label} ({filename}):\n{chunk['text']}")
        sources.append({
            "citation": source_label,
            "filename": filename,
            "document_id": chunk.get("metadata", {}).get("document_id"),
            "chunk_index": chunk.get("metadata", {}).get("chunk_index"),
            "distance": chunk.get("distance"),
        })

    context_text = "\n\n".join(context_parts)

    openai_key = os.getenv("OPENAI_API_KEY", "")
    if not openai_key:
        # No LLM — return retrieved chunks as the answer (useful for dev)
        return {
            "answer": (
                "LLM not configured. Here are the most relevant passages:\n\n"
                + context_text
            ),
            "sources": sources,
            "grounded": False,
        }

    # LLM call via LangChain
    try:
        from langchain_openai import ChatOpenAI  # type: ignore
        from langchain.schema import SystemMessage, HumanMessage  # type: ignore

        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0, api_key=openai_key)
        messages = [
            SystemMessage(content=SYSTEM_PROMPT),
            HumanMessage(
                content=f"Context:\n{context_text}\n\nQuestion: {query}"
            ),
        ]
        response = llm.invoke(messages)
        return {
            "answer": response.content,
            "sources": sources,
            "grounded": True,
        }
    except Exception as exc:
        return {
            "answer": f"LLM call failed: {exc}\n\nRetrieved context:\n{context_text}",
            "sources": sources,
            "grounded": False,
        }
