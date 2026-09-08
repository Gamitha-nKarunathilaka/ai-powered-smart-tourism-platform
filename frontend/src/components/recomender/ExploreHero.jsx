import { MapPin, Play, Plus, Minus, Maximize2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom';

const ISLAND_PATH =
  'M58 4 C70 2 82 10 84 24 C86 38 80 50 82 64 C84 78 92 88 86 100 C80 112 66 116 58 108 C50 100 52 88 44 80 C36 72 24 74 18 62 C12 50 16 36 26 28 C34 21 30 10 40 5 C46 2 52 5 58 4 Z'

export default function ExploreHero({ trip }) {
  const { itinerary, recommendedPlaces = [] } = trip
  const pins = recommendedPlaces.slice(0, 4)
  const navigate = useNavigate();

  // pass the value in to the map page using state
const handleOpenMapPage = () => {
    console.log("🚀 යවන්න හදන සම්පූර්ණ Trip Data:", trip);
    navigate('/map', {
      state: { 
        trip: trip 
      }
    });
  };

  return (
    <div className="relative min-h-[280px] lg:min-h-[285px] rounded-2xl overflow-hidden border border-white/5 bg-gradient-to-r bg-slate-900 via-slate-900 to-[#073050]">
      <div className="flex flex-col md:flex-row">
        <div className="flex-1 p-6 sm:p-8">
          <p className="font-display text-3xl font-semibold text-ink">Explore</p>
          <p className="font-display text-3xl font-semibold text-cyan">{itinerary.destination}</p>
          <p className="mt-2 text-sm text-muted">
            {itinerary.durationDays} Days · {Math.max(itinerary.durationDays - 1, 0)} Nights · {itinerary.destination}
          </p>

          <div className="px-6 mt-8 gap-3 grid grid-cols-3 rounded-xl border border-white/10 bg-white/[0.04] overflow-hidden">
            <Stat value={recommendedPlaces.length || itinerary.days.length} label="Places" />
            <Stat value="Optimized" label="Total Distance" mono={false} />
            <Stat value={`${itinerary.durationDays} Days`} label="Est. Travel Time" />
          </div>
          
          {/*Click button and navigate to the map page*/}
          <button
            type="button"
            onClick={handleOpenMapPage}
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2 text-xs font-medium text-ink hover:border-cyan/50 hover:text-cyan transition-colors cursor-pointer"
          >
            View Full Map
            <Play className="h-3 w-3" strokeWidth={2} fill="currentColor" />
          </button>
        </div>


      </div>
    </div>
  )
}

function Stat({ value, label }) {
  return (
    <div>
      <p className="font-display text-lg font-semibold text-ink">{value}</p>
      <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted mt-0.5">{label}</p>
    </div>
  )
}

function IconBtn({ icon: Icon }) {
  return (
    <div className="h-6 w-6 rounded bg-panel2/80 backdrop-blur border border-line flex items-center justify-center text-muted">
      <Icon className="h-3 w-3" strokeWidth={2} />
    </div>
  )
}
