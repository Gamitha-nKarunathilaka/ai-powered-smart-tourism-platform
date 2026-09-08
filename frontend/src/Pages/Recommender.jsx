import { useState, useEffect } from 'react'
import { useTripPlanner } from '../hooks/useTripPlanner.js'
import TopNav from '../components/recomender/TopNav.jsx'
import Sidebar from '../components/recomender/Sidebar.jsx'
import ExploreHero from '../components/recomender/ExploreHero.jsx'
import Tabs from '../components/recomender/Tabs.jsx'
import RecommendationsList from '../components/recomender/RecommendationsList.jsx'
import AccommodationList from '../components/recomender/AccommodationList.jsx'
import ItineraryPanel from '../components/recomender/ItineraryPanel.jsx'
import ApprovalBar from '../components/recomender/ApprovalBar.jsx'
import { EmptyState, LoadingState, BlockedState } from '../components/recomender/StatusScreens.jsx'

export default function App() {
  const { phase, trip, error, submitting, planTrip, decide } = useTripPlanner()
  const [activeTab, setActiveTab] = useState('recommendations')
  const [activeDay, setActiveDay] = useState(null)

  useEffect(() => {
    if (trip?.itinerary?.days?.length) {
      setActiveDay(trip.itinerary.days[0].day)
      setActiveTab('recommendations')
    }
  }, [trip?.threadId, trip?.status])

  const isReady = trip && trip.status !== 'blocked'

  console.log("സම්පූර්ණ Trip Data එක:", trip);

  return (
    <div className="h-screen flex flex-col bg-bg">
      <TopNav />

      <div className="flex-1 flex min-h-0">
        <Sidebar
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

        <main className="flex-1 min-w-0 overflow-y-auto scrollbar-none">
          {phase === 'loading' && <LoadingState />}

          {phase !== 'loading' && trip?.status === 'blocked' && <BlockedState reason={trip.reason} />}

          {phase !== 'loading' && !trip && <EmptyState />}

          {phase !== 'loading' && isReady && (
            <div className="px-6 py-6 max-w-5xl mx-auto">
              <ExploreHero trip={trip} />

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

      {isReady && trip.status === 'draft' && trip.waitingForApproval && (
        <ApprovalBar onDecision={decide} submitting={submitting} />
      )}

      {error && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 bg-rose text-panel2 text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </div>
  )
}
