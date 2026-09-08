from typing import Annotated, Any, TypedDict
import operator
from langchain_core.messages import AnyMessage

class TravelState(TypedDict, total=False):
    messages: Annotated[list[AnyMessage], operator.add]
    user_id: str
    user_query: str

    trip_constraints: dict[str, Any]
    selected_agents: list[str]
    supervisor_reasoning: str

    # --- Agent Results ---
    flight_results: str
    hotel_results: str
    weather_results: str
    budget_results: str
    
    # අලුතින් එකතු කරන ලද Google Maps ප්‍රතිඵල සඳහා Field එක
    map_results: str 
    
    itinerary: str
    
    # --- Human Approval ---
    approval_request: str
    human_feedback: str
    approved: bool

    # --- Final Output & Metadata ---
    final_response: str
    llm_calls: int