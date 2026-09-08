from flask import Flask, request, jsonify
import traceback
import sys
import uuid
import json
from flask_cors import CORS
from dotenv import load_dotenv

from langchain_core.messages import HumanMessage
from langgraph.types import Command

from api.routes import api_bp
from api.article_routes import article_bp
from core.database import get_database



# graph.py exports its compiled LangGraph as `app` — aliased here to
# `langgraph_app` so it doesn't collide with the Flask `app` instance
# created below.
from graph import app as langgraph_app

load_dotenv()

app = Flask(__name__)

# -----------------------------------------
# Enable CORS
# -----------------------------------------
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
            ]
        }
    },
)

# -----------------------------------------
# Register Blueprints
# -----------------------------------------
app.register_blueprint(
    api_bp,
    url_prefix="/api"
)

app.register_blueprint(
    article_bp,
    url_prefix="/api"
)

# -----------------------------------------




def clean_result_for_json(result):
    def _clean(value):
        if isinstance(value, dict):
            return {k: _clean(v) for k, v in value.items()}
        if isinstance(value, (list, tuple)):
            return [_clean(v) for v in value]
        if hasattr(value, "model_dump"):
            return _clean(value.model_dump())
        if hasattr(value, "dict") and callable(getattr(value, "dict")):
            return _clean(value.dict())
        try:
            json.dumps(value)
            return value
        except TypeError:
            return str(value)

    return _clean(result)


@app.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "message": "Travel AI Backend is running successfully.",
        "services": {
            "mongodb": True,
            "travel_agent": True,
            "mcp": True
        }
    })


@app.get("/api/db-test")
def db_test():

    database = get_database()

    result = database.command("ping")

    return jsonify({
        "message": "MongoDB Atlas connected",
        "database": database.name,
        "result": result
    })



@app.post("/api/plan")
def plan():
    data = request.get_json(force=True)
    query = data.get("query")
    user_id = data.get("user_id", "demo_user")

    if not query:
        return jsonify({"error": "Query is required"}), 400

    try:
        thread_id = f"{user_id}_{uuid.uuid4().hex[:8]}"
        config = {"configurable": {"thread_id": thread_id}}

      
        initial_state = {
            "messages": [HumanMessage(content=query)],
            "user_query": query,
            "trip_constraints": {},
            "selected_agents": [],
            "flight_results": {},
            "hotel_results": {},
            "weather_results": {},
            "budget_results": {},
            "itinerary": {},
            "final_response": {},
            "llm_calls": 0,
        }

      
        result = langgraph_app.invoke(initial_state, config=config)
        safe_result = clean_result_for_json(result)
        waiting_for_approval = "__interrupt__" in result

        return jsonify({
            "thread_id": thread_id,
            "result": safe_result,
            "waiting_for_approval": waiting_for_approval
        })

    except Exception as e:
        tb = traceback.format_exc()
        print(tb, file=sys.stderr)
        return jsonify({
            "success": False,
            "error": str(e),
            "traceback": tb
        }), 500



@app.post("/api/approve")
def submit_approval():
    data = request.get_json(force=True)
    thread_id = data.get("thread_id")
    approved = data.get("approved", True)
    feedback = data.get("feedback", "")

    if not thread_id:
        return jsonify({"error": "Thread ID is required"}), 400

    try:
        config = {"configurable": {"thread_id": thread_id}}
        result = langgraph_app.invoke(
            Command(
                resume={
                    "approved": approved,
                    "feedback": feedback,
                }
            ),
            config=config,
        )

        safe_result = clean_result_for_json(result)
        return jsonify({
            "result": safe_result,
            "waiting_for_approval": False
        })

    except Exception as e:
        tb = traceback.format_exc()
        print(tb, file=sys.stderr)
        return jsonify({"success": False, "error": str(e)}), 500



if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=8000
    )