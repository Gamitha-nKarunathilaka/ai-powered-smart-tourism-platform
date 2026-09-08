
import { FALLBACK_STOPS } from '../constants.js'

function stopToDay(stop) {
  return {
    day: stop.day,
    title: stop.title || stop.place_name,
    activities: [
      {
        time: stop.bestTime || stop.time || 'Anytime',
        description: stop.why_we_recommend || stop.info || '',
      },
    ],
  }
}

function stopToPlace(stop) {
  return {
    name: stop.place_name || stop.title,
    details: stop.why_we_recommend || stop.info || '',
  }
}

const days = [...FALLBACK_STOPS].sort((a, b) => a.day - b.day).map(stopToDay)
const recommendedPlaces = FALLBACK_STOPS.map(stopToPlace)

const demoTrip = {
  status: 'final',
  isDemo: true,
  threadId: 'demo',
  waitingForApproval: false,
  userQuery: `A ${FALLBACK_STOPS.length}-day Sri Lanka highlights trip`,
  tripConstraints: {
    destination: 'Sri Lanka',
    budget: '',
    duration: `${FALLBACK_STOPS.length} days`,
    travelStyle: '',
    specialPreferences: [],
  },
  itinerary: {
    destination: 'Sri Lanka',
    durationDays: FALLBACK_STOPS.length,
    overview:
      'A highlights route across Sri Lanka \u2014 from Colombo\u2019s city life to ancient fortresses, hill country tea estates, and the southern coast.',
    transportation: '',
    weatherSummary: '',
    budgetSummary: '',
    days,
  },
  accommodation: [],
  weather: {
    currentCondition: '',
    currentTemperature: '',
    forecast: [],
    packingTips: [],
  },
  budget: {
    feasible: true,
    feasibilityNotes: '',
    categories: [],
    riskAreas: [],
    savingsTips: [],
  },
  mapInfo: {
    airportTransferTime: '',
    airportTransferAdvice: '',
    localTransitTips: [],
  },
  recommendedPlaces,
}

export default demoTrip