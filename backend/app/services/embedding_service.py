"""
Embedding service — wraps Sentence Transformers for local inference.
Model is loaded once at startup and reused across requests.

The model 'all-MiniLM-L6-v2' (≈80 MB) runs on CPU with no API key required.
Swap for 'all-mpnet-base-v2' for higher quality at the cost of speed.
"""
from __future__ import annotations
from typing import List
import threading

_model = None
_lock = threading.Lock()
MODEL_NAME = "all-MiniLM-L6-v2"


def get_model():
    global _model
    if _model is None:
        with _lock:
            if _model is None:
                from sentence_transformers import SentenceTransformer  # type: ignore
                _model = SentenceTransformer(MODEL_NAME)
    return _model


def embed_texts(texts: List[str]) -> List[List[float]]:
    """
    Return a list of embedding vectors, one per input text.
    Vectors are plain Python float lists (ChromaDB compatible).
    """
    if not texts:
        return []
    model = get_model()
    embeddings = model.encode(texts, show_progress_bar=False, convert_to_numpy=True)
    return embeddings.tolist()


def embed_query(query: str) -> List[float]:
    """Convenience wrapper for single-query embedding."""
    return embed_texts([query])[0]
