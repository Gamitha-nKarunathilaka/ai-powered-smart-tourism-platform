import AgentResult from '../components/recomender/AgentResult.jsx'
import { useState } from 'react'
import { useTripPlanner } from '../hooks/useTripPlanner.js'
import TopNav from '../components/recomender/TopNav.jsx'
import Sidebar from '../components/recomender/Sidebar.jsx'
import ExploreHero from '../components/recomender/ExploreHero.jsx'
import Tabs from '../components/recomender/Tabs.jsx'
import RecommendationsList from '../components/recomender/RecommendationsList.jsx'
import AccommodationList from '../components/recomender/AccommodationList.jsx'
import ItineraryPanel from '../components/recomender/ItineraryPanel.jsx'

import { EmptyState, LoadingState, BlockedState, PlanningProgress } from '../components/recomender/StatusScreens.jsx'

export default function App() {
  const { phase, trip, error, planTrip, reset } = useTripPlanner()
  const [selection, setSelection] = useState({ key: null, tab: 'recommendations', day: null })
  const tripKey = `${trip?.threadId || 'demo'}:${trip?.status || ''}`
  const activeTab = selection.key === tripKey ? selection.tab : 'recommendations'
  const activeDay = (selection.key === tripKey ? selection.day : null) ?? trip?.itinerary?.days?.[0]?.day ?? null
  const setActiveTab = (tab) => setSelection((current) => ({
    key: tripKey, tab, day: current.key === tripKey ? current.day : null,
  }))
  const setActiveDay = (day) => setSelection((current) => ({
    key: tripKey, day, tab: current.key === tripKey ? current.tab : 'recommendations',
  }))

  const isReady = trip && !trip.live && trip.status !== 'blocked'



  const [epoch, bump] = useState(0)
  return (
    <div className="pt-20 md:h-screen flex flex-col bg-bg">
      <TopNav onReset={() => { reset(); bump(n => n + 1) }} />

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        <Sidebar key={epoch}
          onSubmit={planTrip}
          loading={phase === 'loading'}
          days={isReady ? trip.itinerary.days : []}
          activeDay={activeDay}
          onSelectDay={(d) => {
            setActiveDay(d)
            setActiveTab('itinerary')
          }}
          onViewItinerary={() => setActiveTab('itinerary')}
        />

        <main key={phase} className="md:flex-1 min-w-0 md:overflow-y-auto scrollbar-none">
          {phase === 'loading' && !isReady && <LoadingState  />}

          {phase !== 'loading' && trip?.status === 'blocked' && <BlockedState reason={trip.reason} />}

          {phase !== 'loading' && !trip && <EmptyState />}

          {trip?.live && phase !== 'loading' && <AgentResult key={trip.query} trip={trip} />}
          {isReady && (
            <div className="px-6 py-6 max-w-5xl mx-auto">

              <p className="text-cyan text-sm mb-3">Sample trip · Generate your own itinerary in the planner</p><ExploreHero trip={trip} />

              <div className="mt-6">
                <Tabs active={activeTab} onChange={setActiveTab} />

                {activeTab === 'recommendations' && (
                  <RecommendationsList places={trip.recommendedPlaces} destination={trip.itinerary.destination} />
                )}
                {activeTab === 'accommodation' && <AccommodationList hotels={trip.accommodation} />}
                {activeTab === 'itinerary' && (
                  <ItineraryPanel
                    itinerary={trip.itinerary}
                    weather={trip.weather}
                    budget={trip.budget}
                    activeDay={activeDay}
                    onSelectDay={setActiveDay}
                  />
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {error && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-rose-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </div>
  )
}
