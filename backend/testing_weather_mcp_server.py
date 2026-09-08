# pip install mcp requests
import os
from dotenv import load_dotenv
import asyncio

from langchain_mcp_adapters.client import MultiServerMCPClient
#load_dotenv()
load_dotenv(override=True)

WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")

client = MultiServerMCPClient(
    {
        "weather": {
            # created our local machine because we use this "stdio" transport to communicate with the MCP server
            "transport": "stdio",
            "command": r"C:\Users\Hp\Desktop\Travel_Recomender\backend\venv\Scripts\python.exe",
            "args": [
                r"C:\Users\Hp\Desktop\Travel_Recomender\backend\weather_mcp_server.py"
            ],
            "env": {
                "WEATHER_API_KEY": WEATHER_API_KEY
            }
        }
    }
)

async def main():
    print("Loading tools...")
    tools = await client.get_tools()
    print("Tools loaded!")

    for tool in tools:
        print(tool.name)

if __name__ == "__main__":
    asyncio.run(main())