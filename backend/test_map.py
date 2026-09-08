import json
import asyncio

from agents import map_agent

def run_map_agent_test():
    print("🚀 Map Agent Test\n")
    
    
    test_state = {
        "user_query": "I want to visit Colombo to Kandy give the travel plan in Sri Lanka",
        "trip_constraints": {
            "destination": "Kandy",
            "origin": "Colombo",
            "duration": "2 days",
            "budget": "moderate",
            "travel_style": "relaxed",
            "special_preferences": []
        },
        "llm_calls": 0,
        "messages": []
    }
    
    try:
      
        print("⏳ AI Agents are processing the travel request...")
        result = map_agent(test_state)
        
    
        print("\n✅ MAP AGENT OUTPUT:")
        map_results = result.get("map_results", {})
        print(json.dumps(map_results, indent=4))
        
        attractions = map_results.get("nearby_attractions", [])
        print(f"\n🎯 Nearby Attractions: {len(attractions)}")
        
    except Exception as e:
        print(f"\n❌ Error occurred: {e}")

if __name__ == "__main__":
    run_map_agent_test()