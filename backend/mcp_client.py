import os

from langchain_mcp_adapters.client import MultiServerMCPClient

from config import (
    AVIATIONSTACK_API_KEY,
    WEATHER_API_KEY,
    TAVILY_API_KEY,
    GOOGLE_MAPS_API_KEY, 
)

# Create MCP Client
client = MultiServerMCPClient(
    {
        "tavily": {
            "transport": "streamable_http",
            "url": f"https://mcp.tavily.com/mcp/?tavilyApiKey={TAVILY_API_KEY}"
        },

        "aviationstack": {
            "transport": "stdio",
            "command": r"C:\Users\Hp\Desktop\Travel_Recomender\backend\aviationstack-mcp\.venv\Scripts\python.exe",
            "args": [
                "-m",
                "aviationstack_mcp",
                "mcp",
                "run"
            ],
            "env": {
                "AVIATIONSTACK_API_KEY": AVIATIONSTACK_API_KEY
            }
        },
        
        "weather": {
            "transport": "stdio",
            "command": r"C:\Users\Hp\Desktop\Travel_Recomender\backend\venv\Scripts\python.exe",
            "args": [
                r"C:\Users\Hp\Desktop\Travel_Recomender\backend\weather_mcp_server.py"
            ],
            "env": {
                "WEATHER_API_KEY": WEATHER_API_KEY
            }
        },

        "google_maps": {
            "transport": "stdio",
            "command": "npx.cmd",
            "args": [
                "-y",
                "@cablate/mcp-google-map",
                "--stdio"
            ],
            "env": {
                "GOOGLE_MAPS_API_KEY": GOOGLE_MAPS_API_KEY,
                "PATH": os.environ.get("PATH", "")
            }
        }
    }
)


# Cache tools so we don't load them repeatedly
_tools_cache = None


async def get_tools():
    global _tools_cache

    if _tools_cache is None:
        try:
            _tools_cache = await client.get_tools()

        except Exception as e:
            print("\n========== FULL ERROR ==========")
            print(type(e))
            print(repr(e))

            if hasattr(e, "exceptions"):
                print("\nSUB EXCEPTIONS:")
                for i, sub in enumerate(e.exceptions):
                    print(f"\n--- Exception {i+1} ---")
                    print(type(sub))
                    print(repr(sub))

            raise

    return _tools_cache

async def call_tool(tool_name: str, args: dict = None):
    tools = await get_tools()

    tool = next(
        (tool for tool in tools if tool.name == tool_name),
        None,
    )

    if tool is None:
        raise ValueError(f"Tool '{tool_name}' not found")

    return await tool.ainvoke(args or {})


async def tavily_search(query: str, **kwargs):
    """
    Thin wrapper around the real Tavily MCP tool (mcp.tavily.com).

    Any extra kwargs (search_depth, include_images, include_domains,
    max_results, etc.) are forwarded as-is to the remote tool — the
    hosted Tavily MCP server mirrors Tavily's REST API parameter names,
    so callers (e.g. agents.py) can pass those directly:

        tavily_search(
            "hotels in Kandy",
            search_depth="advanced",
            include_images=True,
            include_domains=["booking.com"],
            max_results=6,
        )

    NOTE: the return value from tool.ainvoke() may come back as either
    a parsed dict OR a raw JSON string, depending on how the MCP
    adapter flattens the tool's content blocks. Callers should not
    assume it's a dict — see agents.py's _normalize_tavily_response()
    which handles both cases.
    """
    args = {"query": query, **kwargs}
    return await call_tool("tavily_search", args)


async def list_airports(search: str = "", limit: int = 10):
    return await call_tool("list_airports", {"search": search, "limit": limit, "offset": 0})


async def list_airlines(search: str = "", limit: int = 10):
    return await call_tool("list_airlines", {"search": search, "limit": limit, "offset": 0})


async def current_weather(city: str):
    return await call_tool("get_current_weather", {"city": city})


async def forecast(city: str):
    return await call_tool("get_forecast", {"city": city})



# Google Maps MCP Tools (New)


async def get_maps_directions(origin: str, destination: str):
    """දුර, ගතවන කාලය සහ මාර්ගය ලබා ගැනීම"""
    return await call_tool("maps_directions", {"origin": origin, "destination": destination})


async def get_nearby_places(location: str, place_type: str = "tourist_attraction"):
    """Serch nerby atraction"""
    search_query = f"{place_type.replace('_', ' ')}s in {location}"
    return await call_tool("maps_search_places", {"query": search_query})

async def plan_travel_route(origin: str, destination: str, waypoints: list):
    """Genarate Optimize route plan"""
    return await call_tool("maps_plan_route", {
        "origin": origin, 
        "destination": destination, 
        "waypoints": waypoints
    })

async def search_along_route(origin: str, destination: str, keyword: str = "tourist attractions"):
    """Search for tourist attractions along a route from origin to destination."""
    return await call_tool("maps_search_along_route", {
        "origin": origin,
        "destination": destination,
        "query": keyword
    })

if __name__ == "__main__":
    import asyncio

    async def test_mcp_setup():
        print("==========================================")
        print("Connecting to MCP servers and testing tools...")
        print("==========================================\n")
        
        try:
           
            tools = await get_tools()
            print(f"✅ සාර්ථකයි! හමු වූ මුළු Tools ගණන: {len(tools)}\n")
            print("ස්ථාපිත කර ඇති Tools ලැයිස්තුව:")
            for t in tools:
                print(f"  - {t.name}")
            
            print("\n==========================================")
            print("Testing individual tools...")
            print("==========================================")
            
          
            maps_result = await get_maps_directions("Colombo", "Kandy")
            print("\n[Maps Directions Result]:")
            print(maps_result[:500])
            
            print("\n🎉 All tests completed successfully!")

        except Exception as e:
            print(f"\n❌ Error {type(e).__name__} - {e}")

    asyncio.run(test_mcp_setup())