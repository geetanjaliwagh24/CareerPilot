from typing import TypedDict, Optional, List, Dict, Any

class GraphState(TypedDict):
    """
    Typed state for the PlaceSync LangGraph workflow.
    """
    query: str
    user_id: int
    user_role: str
    
    # Routing
    intent: Optional[str]
    
    # Results
    response: Optional[str]
    sources: Optional[List[Dict[str, Any]]]
    
    # Errors
    error: Optional[str]
