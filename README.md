# 🌍 AI-Powered Smart Tourism Platform(Multi AI agent system with MCP) - Sri Lanka

An autonomous, multi-agent AI travel planning system built with **Python**, **Flask**, and **LangGraph**. This platform leverages a robust state-driven workflow with specialized agents to generate comprehensive, highly tailored, and weather-aware travel itineraries in real-time.

---

## 🏗️ Architecture & Agent Workflow

The system enforces a strict, sequential multi-agent pipeline managed by **LangGraph** with state persistence backed by **MongoDB**:

1. **Supervisor Agent (`supervisor`)**: Extracts user constraints (origin, destination, dates, budget) and initializes the workflow.
2. **Flight Agent (`flight_agent`)**: Analyzes available flight options, airports, airlines, and seasonal advisories.
3. **Map Agent (`map_agent`)**: Determines geographical parameters, explores key attractions, searches along routes, and plans optimized travel directions.
4. **Hotel Agent (`hotel_agent`)**: Fetches accommodation options tightly coupled with the locations selected by the Map Agent.
5. **Weather Agent (`weather_agent`)**: Evaluates current weather and forecasts, providing practical packing tips and seasonality advice without dropping vital attractions.
6. **Budget Agent (`budget_agent`)**: Performs cost breakdowns across categories (flights, hotels, food, activities) and assesses overall financial feasibility.
7. **Itinerary Agent (`itinerary_agent`)**: Synthesizes all gathered data into a structured day-by-day travel itinerary.
8. **Human Approval (`human_approval`)**: Implements a human-in-the-loop checkpoint (`interrupt`) to review or request revisions.
9. **Final Response (`final_response`)**: Produces the final user-ready travel package.

---

## 🧰 Tech Stack

* **Core Framework:** Python, Flask
* **Orchestration:** LangGraph (StateGraph, Checkpointing via MongoDB)
* **LLM & Validation:** LangChain, Pydantic (Structured Outputs)
* **APIs & Tools:** Tavily API (Search & Images), Google Maps & Weather (via MCP tools)
* **Database:** MongoDB (State Persistence & Checkpoints), PostgreSQL

---

## 📂 Project Structure

```text
ai-powered-smart-tourism-platform-sri-lanka/
│
├── agents.py           # Specialist AI agents implementation
├── graph.py            # LangGraph workflow definition & routing logic
├── state.py            # TravelState type definitions
├── config.py           # Environment and LLM configurations
├── app.py              # Flask entry point / API routes
├── prompts/            # Markdown-based system prompts for each agent
└── requirements.txt    # Python dependencies

### 1. Clone the repository
```bash
git clone [https://github.com/Gamitha-nKarunathilaka/ai-powered-smart-tourism-platform-sri-lanka.git](https://github.com/Gamitha-nKarunathilaka/ai-powered-smart-tourism-platform-sri-lanka.git)
cd ai-powered-smart-tourism-platform-sri-lanka
