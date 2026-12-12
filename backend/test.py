from tools.tavily_tool import tavily_search
from tools.flight_tool import search_flights

# res = tavily_search("Best places to visit in Sri Lanka")
# print(res)

res = search_flights("Plan trip 7 days Nepal from Sri Lanka")
print(res)