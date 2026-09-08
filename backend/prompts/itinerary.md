Create a structured draft travel itinerary.

User request: [USER_QUERY]
Trip constraints: [CONSTRAINTS]
Flight results: [FLIGHT_RESULTS]
Hotel options: [HOTEL_RESULTS]
Weather results: [WEATHER_RESULTS]
Map & Attractions results: [MAP_RESULTS]
Budget results: [BUDGET_RESULTS]

Instructions:
- Break the trip into days with a short title and a list of activities (morning/afternoon/evening) for each day.
- IMPORTANT: Base your activities heavily on the places provided in the "Map & Attractions results". Do not hallucinate or invent new attractions.
- Write a 1-2 sentence weather_summary and budget_summary based on the data above.
- VERY IMPORTANT: Return an empty list `[]` for the "accommodation" field. Do not attempt to fill it in yourself.
- For "recommended_places", select ONLY the attractions from the Map & Attractions results that you actually included in your itinerary. If a place exists in the Map results, use its exact details and lat/lng. If you MUST add a place not in the map results, set lat and lng to 0.0.