// This mirrors the shape returned by your LangGraph travel-planner
// backend (the `result` object in the interrupt payload). Swap the
// export below for a fetch() call to your backend endpoint once it's
// wired up, e.g.:
//
//   const res = await fetch(`/api/thread/${threadId}/state`)
//   const tripPlan = await res.json()

const tripPlan = {
  threadId: 'demo_user_01a03a78',
  waitingForApproval: true,
  userQuery: 'I want to visit a beautiful beach with hotels budjet and weather in Sri Lanka',
  tripConstraints: {
    destination: 'Sri Lanka',
    budget: 'budget-friendly',
    specialPreferences: ['beautiful beach'],
  },
  itinerary: {
    destination: 'Sri Lanka',
    durationDays: 5,
    overview:
      'A budget-friendly coastal getaway focused on beautiful beaches, with a mix of relaxation and cultural highlights along the southwest coast.',
    transportation:
      'Airport transfer by prepaid taxi (≈ USD 12-15). Use ride-hailing apps in cities, trains for Colombo-Galle, and a hired driver for the Galle day-trip.',
    weatherSummary:
      'In mid-August the southwest coast is in the monsoon season, with overcast skies, light rain and temperatures around 23-26°C. Pack a lightweight rain jacket, sunscreen and breathable clothing.',
    budgetSummary:
      'Estimated total cost ≈ USD 1,000-1,300, covering flights, 5 nights of budget-friendly beachfront hotels (USD 150-300), meals, local transport and modest activity fees.',
    days: [
      {
        day: 1,
        title: 'Arrival & Colombo Beach Intro',
        activities: [
          { time: 'Morning', description: 'Arrive at Bandaranaike International Airport, take a prepaid taxi to your Colombo beachfront hotel.' },
          { time: 'Afternoon', description: 'Check-in, settle, and enjoy a stroll along the Colombo waterfront (Galle Face Green) for a first taste of the Indian Ocean.' },
          { time: 'Evening', description: 'Relax on the hotel\u2019s private beach, watch the sunset and dine on a budget-friendly local restaurant.' },
        ],
      },
      {
        day: 2,
        title: 'Negombo Beach Day',
        activities: [
          { time: 'Morning', description: 'Take a short 30-minute taxi ride to Negombo; spend the morning sunbathing and swimming at Sentido Heritance Negombo\u2019s golden beach.' },
          { time: 'Afternoon', description: 'Explore Negombo town \u2013 visit the Dutch Fort, bustling fish market and St. Mary\u2019s Church.' },
          { time: 'Evening', description: 'Return to the beach for a sunset walk; enjoy fresh seafood at a local eatery.' },
        ],
      },
      {
        day: 3,
        title: 'Cultural Excursion to Galle',
        activities: [
          { time: 'Morning', description: 'Depart early (train or private driver) for Galle (≈ 2.5h).' },
          { time: 'Mid-day', description: 'Explore Galle Dutch Fort \u2013 wander the ramparts, visit museums and the Galle Lighthouse.' },
          { time: 'Afternoon', description: 'Walk down to Rumassala South Beach for a quick swim and sunset views.' },
          { time: 'Evening', description: 'Head back to Colombo (or stay in Galle if preferred) and relax.' },
        ],
      },
      {
        day: 4,
        title: 'Leisure & Water Activities',
        activities: [
          { time: 'Morning', description: 'Enjoy a relaxed beach morning at your Colombo hotel \u2013 optional snorkel or paddle-board rental.' },
          { time: 'Afternoon', description: 'Visit the nearby Japanese Peace Pagoda on Rumassala Hill for panoramic sea views.' },
          { time: 'Evening', description: 'Stroll through Colombo\u2019s Pettah market or enjoy a budget dinner at a street-food stall.' },
        ],
      },
      {
        day: 5,
        title: 'Departure',
        activities: [
          { time: 'Morning', description: 'Pack, enjoy a final beach walk, and have a quick breakfast at the hotel.' },
          { time: 'Mid-day', description: 'Take a prepaid taxi to the airport, allowing extra time for traffic.' },
        ],
      },
    ],
  },
  accommodation: [
    {
      name: 'Marino Beach Colombo',
      area: 'Colombo',
      priceRange: '',
      notes: 'Beachfront property in Colombo offering easy access to the Indian Ocean; modern rooms and good value for a city-beach stay.',
      bookingUrl: 'https://www.booking.com/hotel/lk/marino-beach-colombo.html',
      imageUrl: 'https://cf.bstatic.com/xdata/images/hotel/max500/156672332.jpg?k=b4f3d04cbc8b0c80193f63046e63e576ba1a50fc9f48289aa152f10a026aab4d&o=&hp=1',
    },
    {
      name: 'Sentido Heritance Negombo',
      area: 'Negombo',
      priceRange: '',
      notes: '5-star resort on Negombo\u2019s golden beach, known for spacious rooms, beachfront pool and a range of dining options; popular with families and couples.',
      bookingUrl: 'https://www.booking.com/fivestars/country/lk.html',
      imageUrl: 'https://cf.bstatic.com/xdata/images/hotel/max1024x768/90365349.jpg?k=49d01f5c2c91036155fe426e0bc3c058a2ae63ee1a1ded359a369700c4a1549f&o=',
    },
    {
      name: 'Taj Samudra, Colombo',
      area: 'Colombo',
      priceRange: '',
      notes: 'Luxury beachfront hotel on Colombo\u2019s waterfront; combines heritage architecture with sea views and upscale amenities.',
      bookingUrl: 'https://www.booking.com/city/lk/colombo.html',
      imageUrl: 'https://cf.bstatic.com/xdata/images/hotel/max1024x768/32900441.jpg?k=f100bbcf92fe79545bb9d24896b947f27e6a8b466986d0262d17a8df38f22c7d&o=',
    },
  ],
  weather: {
    currentCondition: 'overcast clouds',
    currentTemperature: '23.96°C',
    forecast: [
      { date: '2026-08-17', condition: 'light rain', high: '23.6°C', low: '22.81°C' },
      { date: '2026-08-18', condition: 'broken clouds', high: '26.34°C', low: '21.65°C' },
    ],
    packingTips: [
      'Carry a lightweight rain jacket or umbrella for possible showers.',
      'Wear breathable, moisture-wicking clothing to stay comfortable in humid conditions.',
      'Bring a hat and sunscreen for protection against occasional strong sun.',
      'Pack comfortable walking shoes suitable for both wet and dry surfaces.',
    ],
  },
  budget: {
    feasible: true,
    feasibilityNotes:
      'With a modest budget (≈ USD 1,000-1,300 total) the trip is realistic. The main cost variable is the flight; securing a low-cost carrier or early booking keeps the budget within range. Hotel options listed are mid-range but still affordable, especially if booked with discounts.',
    categories: [
      { name: 'Flights', estimatedCost: 'USD 600-900 (round-trip, from major Asian or Middle-East hubs; from Europe/North America 900-1,300).' },
      { name: 'Hotels', estimatedCost: 'USD 30-60/night for 3-star beachfront hotels. 5 nights: USD 150-300.' },
      { name: 'Food', estimatedCost: 'USD 10-15/day at local restaurants and stalls; USD 50-75 for 5 days.' },
      { name: 'Activities', estimatedCost: 'Beach access free; attraction entries ~USD 5-10 each; Galle day-trip driver ~USD 60-80. Total ~USD 70-120.' },
      { name: 'Local Transport', estimatedCost: 'Airport taxi USD 12-15; buses <USD 1; ride-hailing USD 3-5/trip; Galle train ~USD 5. 5-day total USD 40-60.' },
      { name: 'Miscellaneous', estimatedCost: 'Travel insurance USD 20-30; souvenirs USD 20-40. Total ~USD 40-70.' },
    ],
    riskAreas: [
      'Weather: August is monsoon season on the southwest coast; expect showers and humidity.',
      'Health: Tropical climate may cause dehydration or minor stomach issues; stay hydrated and eat at reputable places.',
      'Transport: Traffic congestion in Colombo and occasional delays on trains; allow extra travel time.',
    ],
    savingsTips: [
      'Book flights 2-3 months in advance and use price-alert tools.',
      'Choose hotels with free breakfast to cut food costs.',
      'Use public buses or the train for inter-city travel instead of private drivers.',
      'Eat at local "rice and curry" eateries (budget $2-3 per meal).',
      'Travel with a refillable water bottle and filter tablets to avoid buying bottled water.',
    ],
  },
  mapInfo: {
    airportTransferTime: 'Approximately 45-60 minutes, depending on traffic.',
    airportTransferAdvice:
      'Take a prepaid airport taxi, a ride-hailing service (e.g., PickMe, Uber), or the Airport Express bus (Route 187). Taxis cost around LKR 3,000-3,500; the bus is cheaper (≈ LKR 300) but makes several stops.',
    localTransitTips: [
      'In Colombo, use the City-Bus network (green and blue buses) for short trips; routes are numbered and fares are low.',
      'Ride-hailing apps (PickMe, Uber) are widely available and often faster than regular buses.',
      'For inter-city travel, Sri Lanka Railways offers scenic rides (e.g., Colombo-Kandy, Colombo-Galle). Book AC classes in advance.',
      'For coastal or hill-country attractions, consider hiring a private driver for a day for flexibility.',
    ],
  },
  recommendedPlaces: [
    { name: 'Galle Dutch Fort', details: 'A UNESCO World Heritage site featuring well-preserved colonial architecture, museums, and ocean views. About 120 km (≈2.5h drive) south of Colombo.' },
    { name: 'Galle Lighthouse', details: 'Historic lighthouse within the fort, offering panoramic sea vistas. Located inside Galle Fort, 120 km from Colombo.' },
    { name: 'Rumassala South Beach', details: 'Golden sand beach in Unawatuna, popular for swimming and sunset walks. Roughly 130 km (≈2.5h) from Colombo.' },
    { name: 'Japanese Peace Pagoda - Rumassala', details: 'A tranquil Buddhist pagoda on Rumassala Hill with sweeping views of the coastline. About 130 km from Colombo.' },
    { name: 'Yala National Park', details: 'Sri Lanka\u2019s most visited wildlife park, famed for leopard sightings. Approximately 300 km (≈6h drive) southeast of Colombo.' },
    { name: 'Horton Plains National Park', details: 'High-altitude plateau with the iconic World\u2019s End cliff and Baker\u2019s Falls. Around 180 km (≈4h) east of Colombo via Kandy.' },
    { name: 'Sinharaja Forest Reserve', details: 'A biodiversity hotspot and UNESCO site, ideal for rainforest trekking. About 250 km (≈5h) south-west of Colombo.' },
    { name: 'Minneriya National Park', details: 'Known for the \u2018Gathering\u2019 of wild elephants at Minneriya Tank. Roughly 260 km (≈5.5h) north-east of Colombo.' },
  ],
}

export default tripPlan
