from typing import TypedDict, List, Optional, Any, Dict
from pydantic import BaseModel, Field

class PlacementState(TypedDict):
    """
    Typed graph state for the PlaceSync LangGraph AI Assistant.
    Maintains bounded state without exposing sensitive data.
    """
    request_id: str
    user_id: int
    user_role: str
    query: str
    intent: Optional[str]
    selected_drive_id: Optional[int]
    retrieved_documents: List[Dict[str, Any]]
    structured_results: Optional[Dict[str, Any]]
    response: Optional[str]
    citations: List[str]
    error: Optional[str]

class UserQuerySchema(BaseModel):
    query: str = Field(..., description="The student or TNP query")
    drive_id: Optional[int] = Field(None, description="Optional placement drive ID context")
