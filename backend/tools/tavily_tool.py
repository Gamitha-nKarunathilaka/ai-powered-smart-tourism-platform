from tavily import TavilyClient
from config import TAVILY_API_KEY


# Initialize the Tavily client using the API key from config.
client = TavilyClient(api_key=TAVILY_API_KEY)


def tavily_search(query: str) -> str:

    # Search the web and retrieve up to 5 results.
    response = client.search(query=query, max_results=5)

    formatted_results = []

    # Process each search result starting from index 1.
    for i, r in enumerate(response["results"], 1):

        title = r.get("title", "Unknown")
        url = r.get("url", "")
        snippet = r.get("content", "").strip()

        # Limit the snippet to 300 characters without cutting words.
        if len(snippet) > 300:
            snippet = snippet[:300].rsplit(" ", 1)[0] + "..."

        # Format each result with its title, URL and description.
        formatted_results.append(
            f"{i}. **{title}**\n   {url}\n   {snippet}"
        )

    # Combine all formatted results into a single string.
    return "\n\n".join(formatted_results)