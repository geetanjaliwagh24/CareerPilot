import os
import json
from typing import Dict, Any, List

from langchain_openai import ChatOpenAI
from langchain.schema import SystemMessage, HumanMessage

from app.ai.state import GraphState
from app.services.rag_service import retrieve_context, generate_answer
from app.services.vector_store import PUBLIC_COLLECTION, RESUME_COLLECTION


def _get_llm(temperature: float = 0.0):
    openai_key = os.getenv("OPENAI_API_KEY", "")
    if not openai_key:
        return None
    return ChatOpenAI(model="gpt-4o-mini", temperature=temperature, api_key=openai_key)


# --- 1. Router Node ---
def route_intent(state: GraphState) -> GraphState:
    """Classifies the user query into a specific intent."""
    query = state.get("query", "")
    
    llm = _get_llm()
    if not llm:
        # Fallback without LLM
        state["intent"] = "rag"
        return state
        
    system_prompt = """You are an intent router for a campus placement assistant.
Classify the user's query into EXACTLY ONE of the following intents:
- 'rag': General questions about placement policies, companies, or notices.
- 'eligibility': Questions asking if the user is eligible for a specific company or drive.
- 'resume_analysis': Requests to review, analyze, or compare their resume against a Job Description.
- 'roadmap': Requests to generate a study plan or roadmap for a specific role or company.
- 'interview': Requests for interview practice or common interview questions.

Respond with ONLY the intent string. Do not add any formatting or other text."""
    
    try:
        res = llm.invoke([
            SystemMessage(content=system_prompt),
            HumanMessage(content=query)
        ])
        intent = res.content.strip().lower()
        if intent not in ["rag", "eligibility", "resume_analysis", "roadmap", "interview"]:
            intent = "rag"
        state["intent"] = intent
    except Exception as e:
        state["intent"] = "rag"
        state["error"] = str(e)
        
    return state


# --- 2. RAG Node ---
def process_rag(state: GraphState) -> GraphState:
    """Uses the RAG service to answer general placement questions."""
    query = state.get("query", "")
    
    # Retrieve from public collection
    chunks = retrieve_context(query=query, collection=PUBLIC_COLLECTION, n_results=5)
    
    result = generate_answer(query, chunks)
    state["response"] = result["answer"]
    state["sources"] = result["sources"]
    
    return state


# --- 3. Eligibility Node ---
def process_eligibility(state: GraphState) -> GraphState:
    """Dummy eligibility check for now. Later integrates with DB models."""
    state["response"] = "Based on your profile, I need more specific criteria from the DB to determine eligibility. (Eligibility tool placeholder)"
    state["sources"] = []
    return state


# --- 4. Resume Analysis Node ---
def process_resume_analysis(state: GraphState) -> GraphState:
    """Analyzes the student's resume against a query/JD."""
    query = state.get("query", "")
    user_id = state.get("user_id")
    
    # Retrieve from the student's private resume collection
    chunks = retrieve_context(query=query, collection=RESUME_COLLECTION, n_results=3, owner_user_id=user_id)
    
    if not chunks:
        state["response"] = "I couldn't find your resume. Please upload it in the Documents section first."
        state["sources"] = []
        return state
        
    llm = _get_llm(temperature=0.2)
    if not llm:
        state["response"] = "LLM not configured. Please add OPENAI_API_KEY to analyze your resume."
        state["sources"] = []
        return state
        
    context = "\n".join([c["text"] for c in chunks])
    prompt = f"Student Resume Context:\n{context}\n\nTask: {query}\n\nProvide a constructive analysis."
    
    try:
        res = llm.invoke([SystemMessage(content="You are a career advisor analyzing a student's resume."), HumanMessage(content=prompt)])
        state["response"] = res.content
        state["sources"] = [{"citation": "[Resume]", "filename": "Your Resume"}]
    except Exception as e:
        state["error"] = str(e)
        state["response"] = "Failed to analyze resume."
        state["sources"] = []
        
    return state


# --- 5. Roadmap Node ---
def process_roadmap(state: GraphState) -> GraphState:
    """Generates a study roadmap."""
    query = state.get("query", "")
    llm = _get_llm(temperature=0.4)
    
    if not llm:
        state["response"] = "LLM not configured. Cannot generate roadmap."
        state["sources"] = []
        return state
        
    try:
        res = llm.invoke([
            SystemMessage(content="You are a technical study planner. Create a structured week-by-week roadmap based on the user's request. Keep it concise and actionable."),
            HumanMessage(content=query)
        ])
        state["response"] = res.content
        state["sources"] = []
    except Exception as e:
        state["error"] = str(e)
        state["response"] = "Failed to generate roadmap."
        state["sources"] = []
        
    return state


# --- 6. Interview Practice Node ---
def process_interview(state: GraphState) -> GraphState:
    """Provides interview questions or mock feedback."""
    query = state.get("query", "")
    llm = _get_llm(temperature=0.7)
    
    if not llm:
        state["response"] = "LLM not configured. Cannot start interview practice."
        state["sources"] = []
        return state
        
    try:
        res = llm.invoke([
            SystemMessage(content="You are an expert technical interviewer. Provide 3 challenging interview questions related to the user's request, or provide feedback if they answered previous questions."),
            HumanMessage(content=query)
        ])
        state["response"] = res.content
        state["sources"] = []
    except Exception as e:
        state["error"] = str(e)
        state["response"] = "Failed to process interview."
        state["sources"] = []
        
    return state
