from backend import run_travel_agent

# res = tavily_search("Best places to visit in Sri Lanka")
# print(res)

# res = search_flights("Flights from Sri Lanka to Dubai")
# print(res)

user_input = input("Enter your travel request: ")

res = run_travel_agent(user_input)

print(res["answer"])