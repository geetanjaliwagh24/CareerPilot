"""
Text extraction service.
Supports PDF (via pdfplumber) and plain text.
Falls back to raw bytes→utf-8 for unknown types.

Add: python-pdfplumber to requirements if not already present.
"""
import io
from pathlib import Path


def extract_text(file_path: str, mime_type: str = "") -> str:
    """Return the full text content of a file as a single string."""
    path = Path(file_path)

    if mime_type == "application/pdf" or path.suffix.lower() == ".pdf":
        return _extract_pdf(path)

    if mime_type in ("text/plain", "") or path.suffix.lower() in (".txt", ".md"):
        return path.read_text(encoding="utf-8", errors="replace")

    # Generic fallback: try to decode as UTF-8
    return path.read_bytes().decode("utf-8", errors="replace")


def _extract_pdf(path: Path) -> str:
    try:
        import pdfplumber  # type: ignore
        pages_text: list[str] = []
        with pdfplumber.open(str(path)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text() or ""
                pages_text.append(page_text)
        return "\n\n".join(pages_text)
    except ImportError:
        # pdfplumber not installed — return empty so indexing still proceeds
        return ""
    except Exception as exc:
        raise RuntimeError(f"PDF extraction failed: {exc}") from exc
