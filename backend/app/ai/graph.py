from langgraph.graph import StateGraph, END
from app.ai.state import GraphState
import app.ai.nodes as nodes

def route_edge(state: GraphState) -> str:
    """Conditional edge logic to route based on intent."""
    intent = state.get("intent", "rag")
    
    # Map intents to nodes
    mapping = {
        "rag": "rag_node",
        "eligibility": "eligibility_node",
        "resume_analysis": "resume_node",
        "roadmap": "roadmap_node",
        "interview": "interview_node"
    }
    
    return mapping.get(intent, "rag_node")

def build_graph():
    """Builds and compiles the LangGraph."""
    workflow = StateGraph(GraphState)
    
    # Add Nodes
    workflow.add_node("router", nodes.route_intent)
    workflow.add_node("rag_node", nodes.process_rag)
    workflow.add_node("eligibility_node", nodes.process_eligibility)
    workflow.add_node("resume_node", nodes.process_resume_analysis)
    workflow.add_node("roadmap_node", nodes.process_roadmap)
    workflow.add_node("interview_node", nodes.process_interview)
    
    # Set Entry Point
    workflow.set_entry_point("router")
    
    # Conditional Edges from Router to Task Nodes
    workflow.add_conditional_edges(
        "router",
        route_edge,
        {
            "rag_node": "rag_node",
            "eligibility_node": "eligibility_node",
            "resume_node": "resume_node",
            "roadmap_node": "roadmap_node",
            "interview_node": "interview_node"
        }
    )
    
    # All task nodes go to END
    workflow.add_edge("rag_node", END)
    workflow.add_edge("eligibility_node", END)
    workflow.add_edge("resume_node", END)
    workflow.add_edge("roadmap_node", END)
    workflow.add_edge("interview_node", END)
    
    return workflow.compile()

# Global graph instance
agent_graph = build_graph()

def invoke_agent(query: str, user_id: int, user_role: str) -> dict:
    """Helper to run the graph and extract results."""
    initial_state = {
        "query": query,
        "user_id": user_id,
        "user_role": user_role,
    }
    
    # Run the graph
    result = agent_graph.invoke(initial_state)
    
    return {
        "response": result.get("response", "No response generated."),
        "intent": result.get("intent", "unknown"),
        "sources": result.get("sources", []),
        "error": result.get("error")
    }
