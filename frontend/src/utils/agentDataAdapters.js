/**
 * Adapters: translate the structured JSON coming back from agents.py
 * (flight_results, hotel_results, weather_results, budget_results,
 * itinerary) into the exact prop shapes your existing components expect.
 *
 * Keeping this mapping in one file means if the backend schema changes,
 * you only edit here — the components themselves stay untouched.
 */

const TIME_EMOJI = {
  morning: "🌅",
  afternoon: "☀️",
  evening: "🌆",
};

function emojiForTime(time = "") {
  const key = time.toLowerCase();
  if (key.includes("morning")) return TIME_EMOJI.morning;
  if (key.includes("afternoon")) return TIME_EMOJI.afternoon;
  if (key.includes("evening")) return TIME_EMOJI.evening;
  return "📍";
}

/**
 * itinerary (Itinerary schema from agents.py) -> "stops" array for the
 * Recommendations / RecommendationCard components.
 *
 * NOTE: RecommendationCard expects match%/seasonalityScore/per-stop
 * weather — fields that came from a separate ML place-recommender
 * feature. Our itinerary agent doesn't produce those, so:
 *   - match: a cosmetic placeholder (100, 96, 92, ... descending), NOT
 *     a real relevance score. Consider hiding the match badge in
 *     RecommendationCard if that distinction matters to your users.
 *   - weather: reused from the single overall weather_results for every
 *     stop, since we don't have per-location weather.
 *   - seasonalityScore: left null (the card already handles that).
 */
export function itineraryToStops(itinerary, weatherResults) {
  if (!itinerary?.days) return [];

  const weather = weatherResults
    ? {
        condition: weatherResults.current_condition,
        temperature: weatherResults.current_temperature
          ? Number(weatherResults.current_temperature)
          : undefined,
      }
    : null;

  let index = 0;
  const stops = [];

  for (const day of itinerary.days) {
    for (const activity of day.activities || []) {
      stops.push({
        title: activity.description?.split(/[,.]/)[0]?.slice(0, 60) || `Day ${day.day} stop`,
        emoji: emojiForTime(activity.time),
        image: "", // no image data from the agent — RecommendationCard falls back to a placeholder
        location: itinerary.destination || "",
        category: `Day ${day.day} · ${activity.time || ""}`,
        info: activity.description || "",
        seasonalityScore: null,
        weather,
        match: Math.max(70, 100 - index * 4), // cosmetic ordering only, not a real score
        bestTime: activity.time || "",
        distance: "",
        time: "",
        day: day.day,
      });
      index += 1;
    }
  }

  return stops;
}

/**
 * hotel_results (HotelSearchResult schema) -> "stops" prop for the
 * Accommodation component. Its expected shape (hotel_name,
 * destination_city, price, review_score, image_url, url, ...) comes
 * from a hotel-search API (e.g. Booking.com) — our hotel_agent only
 * gives name/area/price_range/notes, so ratings, review counts, images
 * and booking links legitimately don't exist yet and are left blank.
 * The Accommodation component already handles those gracefully
 * (renders "Not Available" instead of a broken booking link, hides
 * stars when star_rating is 0, etc).
 */
export function hotelResultsToAccommodationStops(hotelResults) {
  const options = hotelResults?.options || [];

  return options.map((h) => ({
    hotel_name: h.name,
    destination_city: h.area,
    address: h.area,
    price: h.price_range,
    review_score: undefined,
    review_word: undefined,
    review_count: 0,
    star_rating: 0,
    distance_to_center: "",
    url: "",
    free_cancellation: false,
    has_pool: false,
    image_url: undefined,
  }));
}

/**
 * itinerary (Itinerary schema) -> "dayPlan" prop for the Itinerary
 * component (AI Generated Itinerary view).
 */
export function itineraryToDayPlan(itinerary) {
  if (!itinerary?.days) return [];

  return itinerary.days.map((day) => ({
    day: day.day,
    route: day.title || "",
    places: (day.activities || []).map(
      (a) => `${a.time ? `${a.time}: ` : ""}${a.description}`
    ),
    note: undefined,
  }));
}