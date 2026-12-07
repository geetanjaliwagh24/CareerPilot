"""
Text chunking service.
Uses a simple fixed-size sliding window with configurable overlap.
This is deterministic and does not require an LLM or external API.
"""
from typing import List


def chunk_text(
    text: str,
    chunk_size: int = 500,
    overlap: int = 100,
) -> List[str]:
    """
    Split `text` into overlapping chunks of roughly `chunk_size` words.

    Args:
        text:       Full document text.
        chunk_size: Target number of words per chunk.
        overlap:    Number of words to repeat at the start of the next chunk.

    Returns:
        List of text chunks (strings).
    """
    words = text.split()
    if not words:
        return []

    chunks: List[str] = []
    start = 0

    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        if end == len(words):
            break
        start += chunk_size - overlap  # slide with overlap

    return [c for c in chunks if c.strip()]
