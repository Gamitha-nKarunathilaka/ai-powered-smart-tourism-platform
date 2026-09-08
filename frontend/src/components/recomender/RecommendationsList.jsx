import { useState } from 'react'
import { Heart, MapPinned, Plus, Check, Waves, Landmark, Mountain, TreePine, Compass, ChevronDown } from 'lucide-react'

function categoryFor(name = '', details = '') {
  const t = `${name} ${details}`.toLowerCase()
  if (t.includes('beach') || t.includes('coast') || t.includes('bay')) return { label: 'Beach', icon: Waves }
  if (t.includes('fort') || t.includes('temple') || t.includes('church') || t.includes('pagoda') || t.includes('heritage'))
    return { label: 'Historic Site', icon: Landmark }
  if (t.includes('park') || t.includes('reserve') || t.includes('forest') || t.includes('wildlife'))
    return { label: 'Nature & Wildlife', icon: TreePine }
  if (t.includes('plain') || t.includes('hill') || t.includes('mountain')) return { label: 'Highlands', icon: Mountain }
  return { label: 'Attraction', icon: Compass }
}

export default function RecommendationsList({ places, destination }) {
  const [added, setAdded] = useState(new Set())
  const [liked, setLiked] = useState(new Set())

  const toggle = (setFn, key) =>
    setFn((cur) => {
      const next = new Set(cur)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })

  if (!places?.length) {
    return (
      <p className="py-10 text-center text-sm text-slate-400">
        No specific recommendations came back for this trip yet.
      </p>
    )
  }

  return (
    <div className="w-full text-white">
      {/* Header matching the screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 py-6">
        <div>
          <h2 className="text-xl font-bold text-white">Recommended for your journey</h2>
          <p className="text-[11px] text-slate-400 mt-1">
            AI optimized places using ML model, weather, seasonality and route planning.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#1c324a] bg-transparent text-xs font-medium text-slate-300 hover:bg-[#1c324a]/30 transition">
            Filter <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#1c324a] bg-transparent text-xs font-medium text-slate-300 hover:bg-[#1c324a]/30 transition">
            Sort by: Best Match <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {places.map((place, i) => {
          const cat = categoryFor(place.name, place.details)
          const Icon = cat.icon
          const isAdded = added.has(place.name)
          const isLiked = liked.has(place.name)
          
          return (
            <div
              key={place.name}
              className={`grid grid-cols-1 xl:grid-cols-[230px_1fr_80px_110px_150px_40px] gap-6 rounded-xl border p-3 lg:p-4 items-center transition-colors ${
                isAdded 
                  ? "border-[#f4c542]/50 bg-[#0c182b]" 
                  : "border-[#1c324a]/60 bg-slate-900 hover:border-[#1c324a]"
              }`}
            >
              {/* 1. Image Block */}
             {/* 1. Image Block */}
              <div className="relative h-[120px] rounded-lg overflow-hidden bg-gradient-to-br from-[#0c223b] to-[#081221] flex items-center justify-center shrink-0">
                {/* 🌟 මෙන්න මෙතැනට image_url එක පෙන්වීමට කෝඩ් එක එකතු කරන්න */}
                {place.imageUrl ? (
                  <img 
                    src={place.imageUrl} 
                    alt={place.name} 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <Icon className="h-10 w-10 text-cyan-900/50" strokeWidth={1} />
                )}

                {i === 0 && (
                  <span className="absolute left-2.5 bottom-2.5 rounded-full bg-[#f4c542] text-black text-[9px] font-bold px-2 py-0.5 z-10">
                    TOP PICK
                  </span>
                )}
              </div>

              {/* 2. Main Content */}
              <div className="flex flex-col h-full justify-center min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-white truncate">
                    {place.name}
                  </h3>
                  {/* Mobile Heart Toggle */}
                  <button
                    onClick={() => toggle(setLiked, place.name)}
                    className="xl:hidden shrink-0 text-slate-500 hover:text-rose-400 transition-colors ml-3"
                  >
                    <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} strokeWidth={2} />
                  </button>
                </div>
                
                <p className="text-[11px] text-slate-400 mt-1 truncate">
                  {destination} <span className="mx-1">•</span> {cat.label}
                </p>
                <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed line-clamp-2">
                  {place.details}
                </p>
                
                <div className="mt-3">
                  <span className="inline-block rounded bg-[#092235] px-2 py-1 text-[9px] text-[#4ea3d3] border border-[#163b58]">
                    Weather not checked
                  </span>
                </div>
              </div>

              {/* 3. Match Score (Mocked to match layout design) */}
              <div className="hidden xl:flex flex-col items-center justify-center border-l border-[#1c324a]/40 h-[80%]">
                <span className="text-[26px] font-bold text-emerald-400 leading-none">94%</span>
                <span className="text-[10px] text-slate-400 mt-1">Match</span>
              </div>

              {/* 4. Details List (Mocked to match layout design) */}
              <div className="hidden xl:flex flex-col justify-center gap-2 text-[10px] text-slate-300 border-l border-[#1c324a]/40 h-[80%] pl-5">
                <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Best Time</p>
                <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Evening</p>
                <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> 0 km</p>
                <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Arrival</p>
              </div>

              {/* 5. Buttons */}
              <div className="flex flex-row xl:flex-col gap-2.5 justify-center mt-3 xl:mt-0">
                <a
                  href={`https://www.google.com/maps/search/${encodeURIComponent(place.name + ' ' + destination)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 xl:flex-none flex items-center justify-center rounded-md border border-[#1c324a] bg-transparent text-[#4ea3d3] px-3 py-2 text-[10px] font-semibold hover:bg-[#1c324a]/40 transition-colors"
                >
                  + View on Map
                </a>
                <button
                  onClick={() => toggle(setAdded, place.name)}
                  className={`flex-1 xl:flex-none flex items-center justify-center rounded-md border px-3 py-2 text-[10px] font-semibold uppercase tracking-wide transition-all ${
                    isAdded
                      ? "border-rose-900/50 bg-rose-900/10 text-rose-400 hover:bg-rose-900/20"
                      : "border-[#143254] bg-[#0c2442] text-white hover:bg-[#102d52]"
                  }`}
                >
                  {isAdded ? "REMOVE -" : "ADD TO TRIP +"}
                </button>
              </div>

              {/* 6. Desktop Heart Icon */}
              <div className="hidden xl:flex items-center justify-center">
                <button
                  onClick={() => toggle(setLiked, place.name)}
                  className="text-slate-500 hover:text-rose-400 transition-colors active:scale-95"
                >
                  <Heart className={`h-[18px] w-[18px] ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}