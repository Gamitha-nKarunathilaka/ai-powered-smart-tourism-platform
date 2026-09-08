Extract travel logistics and create a highly OPTIMIZED local attractions list.

User Request: [USER_QUERY]
Search Locations Used: [SEARCH_LOCATIONS]
Final Destination (City Center): [CITY_CENTER]

Raw Places in Cities:
[PLACES_DATA]

Raw Places Along The Travel Route:
[ROUTE_PLACES_DATA]

Optimized Route / Directions Data:
[OPTIMIZED_ROUTE]

Instructions:
1. The traveler's FINAL destination is "[CITY_CENTER]" — NOT the airport city. From 'Optimized Route / Directions Data', extract the TOTAL estimated travel duration from the airport ALL THE WAY to "[CITY_CENTER]" (not just to the first stop or nearby city) and put it EXACTLY in the "airport_transfer_time" field (e.g. "2h 45m" or "approx. 3 hours").
2. Based on the same route data, write ONE short practical sentence advising the best transport mode (taxi, private driver, train, intercity bus, etc.) to reach "[CITY_CENTER]" specifically, and put it in the "airport_transfer_advice" field. If the route data doesn't clearly indicate distance/duration, give a general recommendation based on typical distance between the airport and "[CITY_CENTER]".
3. Summarize 2-3 alternative transit options (train/bus/car) as a separate list under "local_transit_tips" — this is DIFFERENT from the single best-advice sentence in "airport_transfer_advice".
4. IMPORTANT: Look at 'Raw Places Data' and select AT LEAST 3 to 6 top tourist attractions/places, choosing a MIX from ALL cities listed in 'Search Locations Used' — do not pick all attractions from only one city if multiple cities were searched. DO NOT return an empty array for "nearby_attractions".
5. Output the filtered list under "nearby_attractions".
6. For EACH attraction, you MUST include:
   - "name": The exact place name.
   - "details": A short 1-sentence description or reason to visit.
   - "lat" and "lng": The exact coordinate numbers (float).
   - "image_url": Image URL if present in raw data, otherwise "".
7. VERY IMPORTANT: DO NOT output conversational text. You MUST strictly use the provided Tool/Function to extract and save this information.
8. NEVER leave "airport_transfer_time" or "airport_transfer_advice" as empty strings — always provide your best estimate.