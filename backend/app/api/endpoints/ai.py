from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.models.user import User
from app.api.deps import get_current_active_user
from app.ai.graph import invoke_agent

router = APIRouter()

class AIQueryRequest(BaseModel):
    query: str

class AIQueryResponse(BaseModel):
    response: str
    intent: str
    sources: Optional[List[Dict[str, Any]]] = None
    error: Optional[str] = None

@router.post("/query", response_model=AIQueryResponse)
def query_ai_assistant(
    req: AIQueryRequest,
    current_user: User = Depends(get_current_active_user)
):
    """
    Passes a user query to the LangGraph multi-agent workflow.
    """
    result = invoke_agent(
        query=req.query,
        user_id=current_user.id,
        user_role=current_user.role.value
    )
    
    return AIQueryResponse(**result)
