"""
Sanity test for ChatGroq + with_structured_output(method="function_calling",
falling back to "json_mode") across every schema used in agents.py.

Run from your project root (same folder as agents.py / config.py):

    python test_structured_output.py

Does NOT touch MongoDB or LangGraph, and does NOT call the real MCP
servers (weather/flights/tavily) — it feeds each agent's LLM step with
realistic fake "raw data" so you can verify the structured-output layer
in isolation.
"""

import sys
import traceback
from typing import List

from langchain_core.messages import HumanMessage, SystemMessage
from pydantic import BaseModel, Field

from config import get_llm


# ---- Schemas (kept in sync with agents.py) --------------------------

class GuardrailResult(BaseModel):
    allowed: bool
    reason: str = ""


class TripConstraints(BaseModel):
    destination: str = ""
    origin: str = ""
    duration: str = ""
    budget: str = ""
    travel_style: str = ""
    special_preferences: List[str] = Field(default_factory=list)


class SupervisorPlan(BaseModel):
    selected_agents: List[str]
    trip_constraints: TripConstraints
    reasoning: str = ""


class FlightInfo(BaseModel):
    departure_airport: str = ""
    arrival_airport: str = ""
    airlines: List[str] = Field(default_factory=list)
    estimated_duration: str = ""
    fare_range: str = ""
    peak_season_warning: str = ""
    booking_advice: str = ""


class DayForecast(BaseModel):
    date: str = ""
    condition: str = ""
    high: str = ""
    low: str = ""


class WeatherInfo(BaseModel):
    current_condition: str = ""
    current_temperature: str = ""
    forecast: List[DayForecast] = Field(default_factory=list)
    packing_tips: List[str] = Field(default_factory=list)


class AccommodationOption(BaseModel):
    name: str
    area: str = ""
    price_range: str = ""
    notes: str = ""


class HotelSearchResult(BaseModel):
    options: List[AccommodationOption] = Field(default_factory=list)


class BudgetCategory(BaseModel):
    name: str
    estimated_cost: str = ""


class BudgetInfo(BaseModel):
    categories: List[BudgetCategory] = Field(default_factory=list)
    risk_areas: List[str] = Field(default_factory=list)
    savings_tips: List[str] = Field(default_factory=list)
    feasible: bool = True
    feasibility_notes: str = ""


class Activity(BaseModel):
    time: str
    description: str


class ItineraryDay(BaseModel):
    day: int
    title: str = ""
    activities: List[Activity] = Field(default_factory=list)


class Itinerary(BaseModel):
    overview: str = ""
    destination: str = ""
    duration_days: int = 0
    transportation: str = ""
    weather_summary: str = ""
    budget_summary: str = ""
    accommodation: List[AccommodationOption] = Field(default_factory=list)
    days: List[ItineraryDay] = Field(default_factory=list)


# ---- Test runner (mirrors agents.py's _structured_call fallback) ----

def run_test(name: str, schema: type[BaseModel], system: str, prompt: str):
    print(f"\n{'=' * 70}")
    print(f"TEST: {name}")
    print(f"{'=' * 70}")

    llm = get_llm()
    last_error = None

    for method in ("function_calling", "json_mode"):
        structured_llm = llm.with_structured_output(schema, method=method)
        sys_msg = system + (" Respond with valid JSON only." if method == "json_mode" else "")

        try:
            result = structured_llm.invoke(
                [
                    SystemMessage(content=sys_msg),
                    HumanMessage(content=prompt),
                ]
            )
        except Exception as e:
            last_error = e
            print(f"⚠️  method='{method}' failed: {e}\n")
            continue

        if not isinstance(result, schema):
            print(f"⚠️  method='{method}' returned wrong type: {type(result)}\n")
            continue

        tag = "" if method == "function_calling" else "  (used json_mode fallback)"
        print(f"✅ PASSED — got a valid {schema.__name__}{tag}")
        print(result.model_dump_json(indent=2))
        return True

    print("❌ FAILED — both function_calling and json_mode failed:\n")
    if last_error:
        traceback.print_exception(type(last_error), last_error, last_error.__traceback__)
    return False


def main():
    results = {}

    results["GuardrailResult (valid)"] = run_test(
        "GuardrailResult - valid travel request",
        GuardrailResult,
        "You are an input validation guardrail for a travel planning system.",
        "User request:\nPlan a 5 day trip to Kandy for 2 people, budget friendly.",
    )

    results["SupervisorPlan"] = run_test(
        "SupervisorPlan - agent routing + constraint extraction",
        SupervisorPlan,
        "You route work to specialist agents.",
        """
Decide which specialist agents are needed and extract trip constraints.

Available agents: flight_agent, hotel_agent, weather_agent, budget_agent, itinerary_agent

User request:
Plan a 3 day trip from Colombo to Kandy for 2 people, mid-range budget,
interested in cultural heritage sites, driving by car.
""",
    )

    results["FlightInfo"] = run_test(
        "FlightInfo - flight guidance from raw MCP-style data",
        FlightInfo,
        "You are a flight planning specialist.",
        """
Create flight guidance for this trip.

User request: Trip from Colombo to Kandy by car (domestic, no flights needed
for this route, but assume a hypothetical short domestic flight for testing).

Trip constraints: {"destination": "Kandy", "origin": "Colombo"}

Airport MCP data: [{"name": "Bandaranaike International Airport", "code": "CMB"}, {"name": "Kandy Airport", "code": "MFH"}]
Airline MCP data: [{"name": "SriLankan Airlines"}, {"name": "FitsAir"}]

Fill in likely departure/arrival airports, relevant airlines, estimated
duration, fare range, peak season warning, and booking advice.
""",
    )

    results["HotelSearchResult"] = run_test(
        "HotelSearchResult - extract hotels from raw search text",
        HotelSearchResult,
        "You are a hotel recommendation specialist.",
        """
Extract 3-5 concrete hotel/accommodation options from these search results.

User request: 3 day trip to Kandy, mid-range budget.

Raw hotel search results:
Top rated mid-range hotels in Kandy include Hotel Suisse (lakeside, colonial
style, around $70-90/night), Amaya Hills (hillside resort with pool, around
$100-130/night), and Kandy City Hotel (central location, budget-friendly,
around $40-60/night).
""",
    )

    results["WeatherInfo"] = run_test(
        "WeatherInfo - normalize raw weather API data",
        WeatherInfo,
        "You convert raw weather API data into a clean structured summary.",
        """
Normalize this raw weather API data into the required schema.

Destination: Kandy

Raw current weather data:
{"temp_c": 24, "condition": "Partly cloudy", "humidity": 78}

Raw forecast data:
[{"date": "2026-08-17", "condition": "Light rain", "max_temp_c": 26, "min_temp_c": 19},
 {"date": "2026-08-18", "condition": "Sunny", "max_temp_c": 28, "min_temp_c": 20}]

Also include 2-4 short packing tips appropriate for this weather.
""",
    )

    results["BudgetInfo"] = run_test(
        "BudgetInfo - feasibility assessment",
        BudgetInfo,
        "You are a practical travel budget analyst.",
        """
Analyze whether this trip plan is realistic for the user's budget.

User request: 3 day trip to Kandy for 2 people, mid-range budget (~$500 total).

Flight results: {}
Hotel results: {"options": [{"name": "Hotel Suisse", "price_range": "$70-90/night"}]}
Weather results: {"current_condition": "Partly cloudy"}

Give estimated cost categories, risk areas, savings tips, and whether
the plan is feasible.
""",
    )

    results["Itinerary (with accommodation)"] = run_test(
        "Itinerary - full day-by-day plan including accommodation",
        Itinerary,
        "You are an expert itinerary planner.",
        """
Create a structured draft travel itinerary.

User request: 3 day trip from Colombo to Kandy for 2 people, mid-range
budget, interested in cultural heritage sites, travelling by car.

Trip constraints: {"destination": "Kandy", "origin": "Colombo", "duration": "3 days"}

Hotel options: {"options": [
  {"name": "Hotel Suisse", "area": "Lakeside", "price_range": "$70-90/night", "notes": "Colonial style, central"},
  {"name": "Amaya Hills", "area": "Hillside", "price_range": "$100-130/night", "notes": "Resort with pool"}
]}

Weather results: {"current_condition": "Partly cloudy", "current_temperature": "24C"}
Budget results: {"feasible": true, "feasibility_notes": "Within budget"}

Break the trip into days with activities, and copy the hotel options
into the "accommodation" field.
""",
    )

    print(f"\n{'=' * 70}")
    print("SUMMARY")
    print(f"{'=' * 70}")
    all_passed = True
    for name, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status}  {name}")
        all_passed = all_passed and passed

    print()
    if all_passed:
        print("🎉 All structured output tests passed. agents.py should work fine.")
        sys.exit(0)
    else:
        print("⚠️  Some tests failed — see errors above.")
        print("   Common causes:")
        print("   - GROQ_API_KEY missing/invalid in .env")
        print("   - Model doesn't support tool calling (check GROQ_MODEL in .env)")
        print("   - Rate limit hit (Groq free tier) — wait and retry")
        sys.exit(1)


if __name__ == "__main__":
    main()