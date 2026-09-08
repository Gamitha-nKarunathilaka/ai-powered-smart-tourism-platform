// Backend responses (both /api/plan and /api/approve) nest everything
// under `result`, in snake_case, and split the trip across several
// sibling agent outputs (itinerary / final_response / weather_results /
// budget_results / map_results / hotel_results). This flattens that
// into one camelCase object the display components can consume
// directly, regardless of which stage of the flow produced it.

function mapAccommodation(list = []) {
  return list.map((h) => ({
    name: h.name || '',
    area: h.area || '',
    priceRange: h.price_range || '',
    notes: h.notes || '',
    bookingUrl: h.booking_url || '',
    imageUrl: h.image_url || '',
  }))
}

function mapPlaces(list = []) {
  return list.map((p) => ({
    name: p.name || '',
    details: p.details || '',
    lat: p.lat ?? null, 
    lng: p.lng ?? null,
    imageUrl: p.image_url || '',
  }))
}

export function normalizeTripData({ thread_id, result, waiting_for_approval }) {
  if (!result) return null

  const {
    user_query = '',
    trip_constraints = {},
    itinerary = {},
    final_response = {},
    weather_results = {},
    budget_results = {},
    map_results = {},
    selected_agents = [],
  } = result


  const hasFinal = final_response && Object.keys(final_response).length > 0
  const source = hasFinal ? final_response : itinerary


  const blocked =
    !waiting_for_approval &&
    selected_agents.length === 0 &&
    hasFinal &&
    !source.destination

  if (blocked) {
    return {
      status: 'blocked',
      reason: source.overview || 'This request could not be planned.',
      userQuery: user_query,
    }
  }

  return {
    status: hasFinal ? 'final' : 'draft',
    threadId: thread_id,
    waitingForApproval: !!waiting_for_approval,
    userQuery: user_query,
    tripConstraints: {
      destination: trip_constraints.destination || '',
      budget: trip_constraints.budget || '',
      duration: trip_constraints.duration || '',
      travelStyle: trip_constraints.travel_style || '',
      specialPreferences: trip_constraints.special_preferences || [],
    },
    itinerary: {
      destination: source.destination || trip_constraints.destination || '',
      durationDays: source.duration_days || 0,
      overview: source.overview || '',
      transportation: source.transportation || '',
      weatherSummary: source.weather_summary || '',
      budgetSummary: source.budget_summary || '',
      days: (source.days || []).map((d) => ({
        day: d.day,
        title: d.title || '',
        activities: (d.activities || []).map((a) => ({
          time: a.time || '',
          description: a.description || '',
        })),
      })),
    },
    accommodation: mapAccommodation(source.accommodation?.length ? source.accommodation : undefined)
      .length
      ? mapAccommodation(source.accommodation)
      : mapAccommodation(result.hotel_results?.options),
    weather: {
      currentCondition: weather_results.current_condition || '',
      currentTemperature: weather_results.current_temperature || '',
      forecast: (weather_results.forecast || []).map((f) => ({
        date: f.date || '',
        condition: f.condition || '',
        high: f.high || '',
        low: f.low || '',
      })),
      packingTips: weather_results.packing_tips || [],
    },
    budget: {
      feasible: budget_results.feasible !== false,
      feasibilityNotes: budget_results.feasibility_notes || '',
      categories: (budget_results.categories || []).map((c) => ({
        name: c.name || '',
        estimatedCost: c.estimated_cost || '',
      })),
      riskAreas: budget_results.risk_areas || [],
      savingsTips: budget_results.savings_tips || [],
    },
    mapInfo: {
      airportTransferTime: map_results.airport_transfer_time || '',
      airportTransferAdvice: map_results.airport_transfer_advice || '',
      localTransitTips: map_results.local_transit_tips || [],
    },
    recommendedPlaces: mapPlaces(
      source.recommended_places?.length ? source.recommended_places : map_results.nearby_attractions
    ),
  }
}
