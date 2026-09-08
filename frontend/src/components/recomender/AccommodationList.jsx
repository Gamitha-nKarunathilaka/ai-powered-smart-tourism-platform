import { useState } from 'react'
import { ExternalLink, BedDouble, Plus, Check } from 'lucide-react'

export default function AccommodationList({ hotels }) {
  const [added, setAdded] = useState(new Set())

  const toggleAdded = (name) =>
    setAdded((cur) => {
      const next = new Set(cur)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })

  if (!hotels?.length) {
    return (
      <p className="py-10 text-center text-sm text-muted">
        No hotel options came back for this trip yet.
      </p>
    )
  }

  return (
    <div className="py-4">
      <p className="text-sm font-semibold text-ink">Where to stay</p>
      <p className="text-xs text-muted mt-0.5 mb-4">Sourced from current Booking.com listings.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {hotels.map((hotel) => {
          const isAdded = added.has(hotel.name)
          return (
            <div
              key={hotel.name}
              className="rounded-xl border border-line bg-panel overflow-hidden hover:border-cyan/30 transition-colors"
            >
              <div className="relative h-36 bg-panel2">
                {hotel.imageUrl ? (
                  <img src={hotel.imageUrl} alt={hotel.name} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <BedDouble className="h-8 w-8 text-muted" strokeWidth={1.25} />
                  </div>
                )}
                <span className="absolute top-2 left-2 rounded bg-panel2/80 backdrop-blur text-[10px] font-mono uppercase tracking-wide text-cyan px-2 py-0.5 border border-cyan/30">
                  {hotel.area}
                </span>
              </div>

              <div className="p-4">
                <p className="font-display font-semibold text-ink">{hotel.name}</p>
                <p className="mt-1.5 text-xs text-muted leading-relaxed line-clamp-2">{hotel.notes}</p>
                {hotel.priceRange && (
                  <p className="mt-2 font-mono text-xs text-cyan">{hotel.priceRange}</p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  {hotel.bookingUrl && (
                    <a
                      href={hotel.bookingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] font-medium text-ink hover:border-cyan/50 hover:text-cyan transition-colors"
                    >
                      Booking.com
                      <ExternalLink className="h-3 w-3" strokeWidth={2} />
                    </a>
                  )}
                  <button
                    onClick={() => toggleAdded(hotel.name)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                      isAdded ? 'bg-green/15 text-green' : 'bg-cyan text-panel2 hover:bg-cyan/90'
                    }`}
                  >
                    {isAdded ? <Check className="h-3 w-3" strokeWidth={2.5} /> : <Plus className="h-3 w-3" strokeWidth={2.5} />}
                    {isAdded ? 'Added' : 'Add to Trip'}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
