"""Run from backend/ with python -m uvicorn travel_api:app --reload."""
import logging
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, ConfigDict
from backend import run_travel_agent
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="TravelAgent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class TravelRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    message: str = Field(min_length=1, max_length=6000)
    thread_id: str | None = Field(default=None, pattern=r"^user_[a-f0-9]{32}$")


@app.post("/api/chat")
def chat(body: TravelRequest):
    try:
        data = run_travel_agent(body.message, thread_id=body.thread_id)
        if not data.get("answer") or not data.get("thread_id"):
            raise ValueError("Incomplete agent response")
        return {key: data.get(key) for key in (
            "thread_id", "answer", "itinerary", "flight_results", "hotel_results"
        )}
    except Exception as exc:
        logger.error("Travel agent failed (%s)", type(exc).__name__)
        raise HTTPException(502, "Planning failed. Check the backend terminal and retry.") from exc
