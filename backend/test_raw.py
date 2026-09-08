import asyncio
from mcp_client import get_maps_directions, get_nearby_places

async def run_raw_test():
   

    try:
        route = await get_maps_directions("Colombo, Sri Lanka", "Kandy, Sri Lanka")
        print(route[:1000]) 
    except Exception as e:
        print(f"❌ Directions Error: {e}")

    print("\n--------------------------------------------------\n")

    print("2. Search Nearby Places \n")
    try:
        places = await get_nearby_places("Kandy, Sri Lanka", "tourist_attraction")
        print(places[:2000]) 
    except Exception as e:
        print(f"❌ Places Error: {e}")

if __name__ == "__main__":
    asyncio.run(run_raw_test())