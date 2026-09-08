import asyncio
import json
import requests
from typing import List, Optional
from dotenv import load_dotenv
import time
from tavily import TavilyClient
import os
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langgraph.types import interrupt
from pydantic import BaseModel, Field

from config import get_llm
from mcp_client import (
    current_weather, forecast, list_airlines, list_airports, tavily_search,
    get_maps_directions, get_nearby_places,plan_travel_route,search_along_route,search_along_route
)
from state import TravelState

load_dotenv()
llm = get_llm()

def load_prompt(file_path: str, **kwargs) -> str:
    """MD file එකක් කියවා එයට දත්ත ආදේශ කිරීම සඳහා"""
    with open(file_path, "r", encoding="utf-8") as file:
        text = file.read()
    
    for key, value in kwargs.items():
        text = text.replace(f"[{key}]", str(value))
        
    return text


# Pydantic schemas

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

class MapSearchQuery(BaseModel):
    attraction_search_locations: List[str] = Field(description="List of specific cities to search for attractions")
    airport_location: str = Field(description="The relevant airport for this destination")
    city_center: str = Field(description="The final destination city center")
    route_waypoints: List[str] = Field(default_factory=list, description="Major stops or cities between origin and destination to plan the optimized route")

class TouristPlace(BaseModel):
    name: str = Field(description="The exact place name")
    details: str = Field(description="A short 1-sentence description or reason to visit")
    lat: float = Field(description="Latitude of the place")
    lng: float = Field(description="Longitude of the place")
    image_url: str = Field(default="", description="Image URL if present, otherwise empty")

class MapInfo(BaseModel):
    airport_transfer_time: str = Field(default="", description="Estimated time from airport to city center")
    airport_transfer_advice: str = Field(default="", description="Best way to travel from airport (taxi, train, etc.)")
    nearby_attractions: List[TouristPlace] = Field(default_factory=list)
    local_transit_tips: List[str] = Field(default_factory=list)


class WeatherInfo(BaseModel):
    current_condition: str = ""
    current_temperature: str = ""
    forecast: List[DayForecast] = Field(default_factory=list)
    packing_tips: List[str] = Field(default_factory=list)
    seasonality_advice: str = Field(default="", description="Advice on why certain places were kept or removed based on weather")
    

class AccommodationOption(BaseModel):
    name: str = Field(description="Hotel or property name")
    area: str = Field(default="", description="Neighborhood / area it's located in")
    price_range: str = Field(default="", description="e.g. '$50-80/night' or 'mid-range'")
    notes: str = Field(default="", description="Why it's recommended, amenities, etc.")
    booking_url: Optional[str] = Field(default="", description="Booking link or website URL")
    image_url: Optional[str] = Field(default="", description="URL of the hotel image")

class HotelSearchResult(BaseModel):
    options: List[AccommodationOption] = Field(default_factory=list)

class HotelPick(BaseModel):
    name: str = Field(description="Hotel/property name as it appears in the search result")
    area: str = Field(default="", description="Neighborhood / area it's located in")
    price_range: str = Field(default="", description="Approximate price range if mentioned, else empty")
    notes: str = Field(default="", description="Short note on why it fits, based on the result content")
    source_index: int = Field(
        description="The [N] index of the raw search result this hotel was extracted from. "
        "Must be one of the indices actually shown in the numbered list."
    )

class HotelPicks(BaseModel):
    picks: List[HotelPick] = Field(default_factory=list)

class BudgetCategory(BaseModel):
    name: str = Field(description="e.g. 'Flights', 'Hotels', 'Food', 'Activities'")
    estimated_cost: str = ""

class BudgetInfo(BaseModel):
    categories: List[BudgetCategory] = Field(default_factory=list)
    risk_areas: List[str] = Field(default_factory=list)
    savings_tips: List[str] = Field(default_factory=list)
    feasible: bool = True
    feasibility_notes: str = ""

class Activity(BaseModel):
    time: str = Field(description="Morning / Afternoon / Evening or a clock time")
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
    recommended_places: List[TouristPlace] = Field(default_factory=list)
    days: List[ItineraryDay] = Field(default_factory=list)


# LLM call helpers

def _llm_text(system: str, prompt: str) -> str:
    response = llm.invoke(
        [
            SystemMessage(content=system),
            HumanMessage(content=prompt),
        ]
    )
    return response.content


def _structured_call(system: str, prompt: str, schema: type[BaseModel], retries: int = 2) -> BaseModel:
    last_error = None

    for method in ("function_calling", "json_mode"):
        structured_llm = llm.with_structured_output(schema, method=method)

        messages = [
            SystemMessage(
                content=system
                + (" Respond with valid JSON only." if method == "json_mode" else "")
            ),
            HumanMessage(content=prompt),
        ]

        for attempt in range(retries):
            try:
                result = structured_llm.invoke(messages)
                print(f"\n========== STRUCTURED OUTPUT [{schema.__name__} via {method}] ==========")
                print(result.model_dump_json(indent=2))
                print("=====================================================================\n")
                return result
            except Exception as e:
                last_error = e
                print(f"\n========== STRUCTURED OUTPUT RETRY {attempt + 1} [{schema.__name__} via {method}] ==========")
                print(str(e))
                print("=====================================================================================\n")
                messages.append(
                    HumanMessage(
                        content="Your last response was invalid or malformed JSON. "
                        "Respond again with complete, valid JSON matching the schema exactly. "
                        "Double check every object and array is properly closed."
                    )
                )

        print(f"\n[structured_call] '{method}' exhausted retries for {schema.__name__}, trying next method...\n")

    raise RuntimeError(f"Failed to get valid structured output for {schema.__name__}") from last_error


# Supervisor and Agent functions
def supervisor_agent(state: TravelState):
    query = state["user_query"]

    guardrail_result = _structured_call(
        "You are an input validation guardrail for a travel planning system. "
        "Decide whether the user's request is a valid travel planning request.",
        f"User request:\n{query}",
        GuardrailResult,
    )

    if not guardrail_result.allowed:
        reason = guardrail_result.reason or "Request rejected by input guardrail."

        return {
            "selected_agents": [],
            "trip_constraints": {},
            "supervisor_reasoning": reason,
            "final_response": Itinerary(overview=reason).model_dump(),
            "messages": [
                AIMessage(content=f"Guardrail blocked request: {reason}")
            ],
            "llm_calls": state.get("llm_calls", 0) + 1,
        }

    prompt = load_prompt("prompts/supervisor.md", USER_QUERY=query)

    parsed = _structured_call(
        "You extract travel constraints and route work to specialist agents.",
        prompt,
        SupervisorPlan,
    )

    required_agents = [
        "flight_agent",
        "map_agent",
        "hotel_agent",
        "weather_agent",
        "budget_agent",
        "itinerary_agent"
    ]

    return {
        "selected_agents": required_agents,
        "trip_constraints": parsed.trip_constraints.model_dump(),
        "supervisor_reasoning": parsed.reasoning,
        "messages": [AIMessage(content="Supervisor extracted constraints and enforced the strict agent pipeline.")],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }

# Flight agent -----------------------------------------------------

def flight_agent(state: TravelState):
    query = state["user_query"]
    constraints = state["trip_constraints"]
    destination = constraints["destination"]

    airports = asyncio.run(list_airports(destination, limit=10))
    airlines = asyncio.run(list_airlines("", limit=10))

    prompt = load_prompt(
        "prompts/flight.md",
        USER_QUERY=query,
        CONSTRAINTS=constraints,
        AIRPORT_DATA=str(airports)[:3000],
        AIRLINE_DATA=str(airlines)[:3000]
    )

    parsed = _structured_call(
        "You are a flight planning specialist.",
        prompt,
        FlightInfo,
    )

    flight_dict = parsed.model_dump()

    return {
        "flight_results": flight_dict,
        "messages": [AIMessage(content=json.dumps(flight_dict))],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }



# Map agent ------------------------------------------------------------------------------------------


_image_cache = {}

_tavily_client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def get_tavily_place_image(place_name, retries=2):
    """Tavily search API එකේ built-in image search එකෙන් place image එකක් ලබා ගැනීම"""
    if place_name in _image_cache:
        return _image_cache[place_name]

    result = ""
    delay = 1.0

    for attempt in range(retries + 1):
        try:
            response = _tavily_client.search(
                query=f"{place_name} Sri Lanka tourist attraction",
                include_images=True,
                max_results=2
            )
            images = response.get("images", [])
            if images:
                first = images[0]
                result = first.get("url") if isinstance(first, dict) else first
            break

        except Exception as e:
            err_str = str(e).lower()
            if "rate" in err_str or "429" in err_str:
                print(f"⏳ Tavily rate limited for '{place_name}', retry {attempt + 1}")
                time.sleep(delay)
                delay *= 2
                continue
            print(f"⚠️ Tavily image search failed for '{place_name}': {e}")
            break

    _image_cache[place_name] = result
    return result


def get_google_place_image(place, place_name=None):
    """Place object get for image"""
    name_to_use = place_name or place.get("name") or place.get("displayName", {}).get("text")
    if not name_to_use:
        return ""
    return get_tavily_place_image(name_to_use)


def _extract_places_json(raw_result):
    """MCP raw result eken pure list of place dicts"""
    try:
        if isinstance(raw_result, list) and raw_result and "text" in raw_result[0]:
            return json.loads(raw_result[0]["text"])
        return raw_result if isinstance(raw_result, list) else []
    except Exception:
        return []


def map_agent(state: TravelState):
    constraints = state.get("trip_constraints", {})
    destination = constraints.get("destination", "Unknown")
    user_query = state.get("user_query", "")

    search_decision_prompt = load_prompt(
        "prompts/map_search.md",
        USER_QUERY=user_query,
        DESTINATION=destination,
        CONSTRAINTS=json.dumps(constraints)
    )

    search_params = _structured_call(
        "You are an AI geography expert that determines precise map search parameters based strictly on the user's travel constraints.",
        search_decision_prompt,
        MapSearchQuery
    )

    places_data = []
    print("\n--- 🔍 API RAW DATA CHECK ---")

    for loc in search_params.attraction_search_locations:
        try:
            city_places = asyncio.run(get_nearby_places(location=loc))
            parsed_places = _extract_places_json(city_places)

            compact = []
            for p in parsed_places[:6]:
                place_name = p.get("name")
                img_url = get_google_place_image(p, place_name)

                compact.append({
                    "name": place_name,
                    "lat": p.get("location", {}).get("lat"),
                    "lng": p.get("location", {}).get("lng"),
                    "rating": p.get("rating"),
                    "type": p.get("primary_type"),
                    "image_url": img_url
                })
                time.sleep(0.3)
            print(f"📍 '{loc}' → {len(compact)} places parsed")
            places_data.append({"location_searched": loc, "results": compact})
        except Exception as e:
            print(f"❌ Error fetching places for {loc}: {e}")
    print("-----------------------------\n")

  
    route_places_data = []
    if search_params.route_waypoints:
        try:
            along_route = asyncio.run(search_along_route(
                origin=search_params.airport_location,
                destination=search_params.city_center
            ))
            route_places_data.append({"route_places": along_route})
        except Exception as e:
            print(f"Error fetching places along route: {e}")

   
    optimized_route_data = {}
    if search_params.route_waypoints:
        try:
            optimized_route_data = asyncio.run(plan_travel_route(
                origin=search_params.airport_location,
                destination=search_params.city_center,
                waypoints=search_params.route_waypoints
            ))
        except Exception as e:
            print(f"Error planning optimized route: {e}")
    else:
        optimized_route_data = asyncio.run(get_maps_directions(
            origin=search_params.airport_location,
            destination=search_params.city_center
        ))

   
    filter_prompt = load_prompt(
        "prompts/map_filter.md",
        USER_QUERY=user_query,
        SEARCH_LOCATIONS=search_params.attraction_search_locations,
        PLACES_DATA=str(places_data)[:5000],
        CITY_CENTER=search_params.city_center,
        ROUTE_PLACES_DATA=str(route_places_data)[:2000],
        OPTIMIZED_ROUTE=str(optimized_route_data)[:3000]
    )

    parsed = _structured_call(
        "You are a strict data extraction bot. You MUST use the provided tool/schema to extract MapInfo. Do not generate plain text.",
        filter_prompt,
        MapInfo,
    )
    map_dict = parsed.model_dump()

    
    image_lookup = {}
    for loc_group in places_data:
        for p in loc_group.get("results", []):
            if p.get("name"):
                image_lookup[p["name"].strip().lower()] = p.get("image_url", "")

    for place in map_dict.get("nearby_attractions", []):
        name_key = (place.get("name") or "").strip().lower()
        img = image_lookup.get(name_key, "")

        if not img:
            for key, val in image_lookup.items():
                if key and (key in name_key or name_key in key):
                    img = val
                    break
        if not img and place.get("name"):
            img = get_tavily_place_image(place["name"])

        place["image_url"] = img if isinstance(img, str) and img.startswith(("http://", "https://")) else ""

        if "lat" not in place or place["lat"] is None:
            place["lat"] = 0.0
        if "lng" not in place or place["lng"] is None:
            place["lng"] = 0.0

    return {
        "map_results": map_dict,
        "messages": [AIMessage(content=json.dumps(map_dict))],
        "llm_calls": state.get("llm_calls", 0) + 2,
    }


def _normalize_tavily_response(raw) -> tuple[list[dict], list[str]]:
    if isinstance(raw, list):
        text_parts = [
            b.get("text", "") for b in raw
            if isinstance(b, dict) and b.get("type") == "text"
        ]
        if not text_parts:
            return [], []
        try:
            raw = json.loads("".join(text_parts))
        except (json.JSONDecodeError, ValueError):
            return [], []

    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except (json.JSONDecodeError, ValueError):
            return [], []

    if isinstance(raw, dict) and "content" in raw and "results" not in raw:
        blocks = raw.get("content") or []
        text_parts = [b.get("text", "") for b in blocks if isinstance(b, dict) and b.get("type") == "text"]
        if text_parts:
            try:
                raw = json.loads("".join(text_parts))
            except (json.JSONDecodeError, ValueError):
                return [], []

    if not isinstance(raw, dict):
        return [], []

    results = []
    for r in raw.get("results", []) or []:
        if isinstance(r, dict):
            results.append({
                "title": r.get("title", ""),
                "url": r.get("url", ""),
                "content": r.get("content", ""),
            })

    images = []
    for img in raw.get("images", []) or []:
        if isinstance(img, str):
            images.append(img)
        elif isinstance(img, dict):
            url = img.get("url") or img.get("image_url") or ""
            if url:
                images.append(url)

    return results, images


def hotel_agent(state: TravelState):
    destination = state.get("trip_constraints", {}).get("destination", "")
    map_results = state.get("map_results", {})
    nearby_attractions = map_results.get("nearby_attractions", [])

    if nearby_attractions:
        place_names = list(set([p.get("name", "") for p in nearby_attractions if p.get("name")]))
        
        if len(place_names) > 3:
            places_str = ", ".join(place_names[:3]) + " and nearby areas"
        else:
            places_str = ", ".join(place_names)

        search_query = f"best hotels and accommodations near {places_str} in {destination}"
        print(f"\n🏨 [Hotel Agent] Searching hotels based on Map locations: {search_query}\n")
    else:
        search_query = f"hotels to stay in {destination or state['user_query']}"

    raw_results = asyncio.run(
        tavily_search(
            search_query,
            search_depth="advanced",
            include_images=True,
            include_domains=["booking.com"],
            max_results=6,
        )
    )
  
    results, images = _normalize_tavily_response(raw_results)

    booking_results = [r for r in results if "booking.com" in r["url"].lower()]
    if booking_results:
        results = booking_results

    if not results:
        raw_results = asyncio.run(
            tavily_search(
                search_query,
                search_depth="advanced",
                include_images=True,
                max_results=6,
            )
        )
        results, images = _normalize_tavily_response(raw_results)

    if not results:
        empty = HotelSearchResult()
        return {
            "hotel_results": empty.model_dump(),
            "messages": [AIMessage(content=json.dumps(empty.model_dump()))],
            "llm_calls": state.get("llm_calls", 0) + 1,
        }

    numbered_list = "\n\n".join(
        f"[{i}] {r['title']}\nURL: {r['url']}\n{r['content'][:400]}"
        for i, r in enumerate(results)
    )

    prompt = load_prompt(
        "prompts/hotel.md",
        NUMBERED_LIST=numbered_list,
        USER_QUERY=state['user_query']
    )

    picks = _structured_call(
        "You are a hotel recommendation specialist. You never write URLs "
        "yourself — you only reference results by their index number.",
        prompt,
        HotelPicks,
    )

    unique_picks = []
    seen_indices = set()
    for pick in picks.picks:
        if pick.source_index not in seen_indices:
            seen_indices.add(pick.source_index)
            unique_picks.append(pick)

    options: List[AccommodationOption] = []
    for i, pick in enumerate(unique_picks):
        source = results[pick.source_index] if 0 <= pick.source_index < len(results) else None
        fallback_url = source["url"] if source else ""
        fallback_image = images[i % len(images)] if images else ""

        booking_url, image_url = fallback_url, fallback_image
        location_hint = pick.area or destination
        specific_query = f"{pick.name} {location_hint} hotel booking.com"

        try:
            specific_raw = asyncio.run(tavily_search(
                specific_query,
                search_depth="basic",
                include_images=True,
                max_results=3,
            ))
            specific_results, specific_images = _normalize_tavily_response(specific_raw)
            specific_booking = [r for r in specific_results if "booking.com" in r["url"].lower()]

            if specific_booking:
                booking_url = specific_booking[0]["url"]
            if specific_images:
                image_url = specific_images[0]
        except Exception:
            pass

        options.append(
            AccommodationOption(
                name=pick.name,
                area=pick.area,
                price_range=pick.price_range,
                notes=pick.notes,
                booking_url=booking_url,
                image_url=image_url,
            )
        )

    hotel_result = HotelSearchResult(options=options)
    hotel_dict = hotel_result.model_dump()

    return {
        "hotel_results": hotel_dict,
        "messages": [AIMessage(content=json.dumps(hotel_dict))],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }

 # Weather agent ------------------------------------------------

def weather_agent(state: TravelState):
    constraints = state.get("trip_constraints", {})
    city = constraints.get("destination", "")

    weather_data = asyncio.run(current_weather(city))
    forecast_data = asyncio.run(forecast(city))

    prompt = load_prompt(
        "prompts/weather.md",
        CITY=city,
        CURRENT_WEATHER=str(weather_data)[:2000],
        FORECAST_DATA=str(forecast_data)[:2000],
    )

    parsed = _structured_call(
        "You are a travel weather expert. Provide weather conditions, forecast, packing tips, and seasonal advice for the trip.",
        prompt,
        WeatherInfo,
    )

    weather_dict = parsed.model_dump()

    return {
        "weather_results": weather_dict,
        "messages": [AIMessage(content=json.dumps(weather_dict))],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }
# Budjet agent--------------------------------------------------------------------------------------

def budget_agent(state: TravelState):
   
    prompt = load_prompt(
        "prompts/budget.md",
        USER_QUERY=state['user_query'],
        CONSTRAINTS=json.dumps(state.get('trip_constraints', {})),
        FLIGHT_RESULTS=json.dumps(state.get('flight_results', {})),
        HOTEL_RESULTS=json.dumps(state.get('hotel_results', {})),
        WEATHER_RESULTS=json.dumps(state.get('weather_results', {})),
        MAP_RESULTS=json.dumps(state.get('map_results', {}))
    )

    parsed = _structured_call(
        "You are a practical travel budget analyst.",
        prompt,
        BudgetInfo,
    )

    budget_dict = parsed.model_dump()

    return {
        "budget_results": budget_dict,
        "messages": [AIMessage(content=json.dumps(budget_dict))],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }


# Itinerary agent --------------------------------------------------------------------------------------
def itinerary_agent(state: TravelState):
    map_results = state.get("map_results", {})
    places_list = map_results.get("nearby_attractions", [])

    prompt = load_prompt(
        "prompts/itinerary.md",
        USER_QUERY=state.get('user_query', ''),
        CONSTRAINTS=json.dumps(state.get('trip_constraints', {})),
        FLIGHT_RESULTS=json.dumps(state.get('flight_results', {})),
        HOTEL_RESULTS=json.dumps(state.get('hotel_results', {})),
        WEATHER_RESULTS=json.dumps(state.get('weather_results', {})),
        MAP_RESULTS=json.dumps(map_results),  # 👈 සම්පූර්ණ map_results ටිකම යවනවා
        BUDGET_RESULTS=json.dumps(state.get('budget_results', {}))
    )

    parsed = _structured_call(
        "You are an expert itinerary planner.",
        prompt,
        Itinerary,
    )

    itinerary_dict = parsed.model_dump()
    hotel_results = state.get("hotel_results")
    hotel_options = hotel_results.get("options", []) if isinstance(hotel_results, dict) else []
    if hotel_options:
        itinerary_dict["accommodation"] = hotel_options

  
    if places_list:
        itinerary_dict["recommended_places"] = places_list

    approval_request = f"Please review this draft travel plan for {parsed.destination or 'your trip'}."

    return {
        "itinerary": itinerary_dict,
        "approval_request": approval_request,
        "messages": [AIMessage(content="Draft itinerary created for human review.")],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }

def human_approval_agent(state: TravelState):
    feedback = interrupt(
        {
            "question": "Do you approve this itinerary?",
            "draft_itinerary": state.get("itinerary", {}),
            "approval_request": state.get("approval_request", ""),
            "expected_response": {
                "approved": True,
                "feedback": "Optional feedback for revision",
            },
        }
    )

    approved = feedback["approved"]
    human_feedback = feedback["feedback"]

    return {
        "approved": approved,
        "human_feedback": human_feedback,
        "messages": [AIMessage(content="Human approval step completed.")],
    }


def final_response_agent(state: TravelState):
    if state.get("approved"):
        prompt = load_prompt(
            "prompts/final_response_approved.md",
            DRAFT_ITINERARY=json.dumps(state.get('itinerary', {})),
            BUDGET_NOTES=json.dumps(state.get('budget_results', {}))
        )
    else:
        prompt = load_prompt(
            "prompts/final_response_revision.md",
            USER_QUERY=state.get('user_query', ''),
            DRAFT_ITINERARY=json.dumps(state.get('itinerary', {})),
            HUMAN_FEEDBACK=state.get('human_feedback', ''),
            BUDGET_NOTES=json.dumps(state.get('budget_results', {}))
        )

    parsed = _structured_call(
        "You produce final user-ready travel plans.",
        prompt,
        Itinerary,
    )

    final_dict = parsed.model_dump()

    if not final_dict.get("accommodation"):
        draft_itinerary = state.get("itinerary")
        if isinstance(draft_itinerary, dict):
            final_dict["accommodation"] = draft_itinerary.get("accommodation", [])

    if not final_dict.get("recommended_places"):
        draft_itinerary = state.get("itinerary")
        if isinstance(draft_itinerary, dict):
            final_dict["recommended_places"] = draft_itinerary.get("recommended_places", [])

    return {
        "final_response": final_dict,
        "messages": [AIMessage(content=json.dumps(final_dict))],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }