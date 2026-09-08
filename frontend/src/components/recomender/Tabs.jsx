import { Star, BedDouble, CalendarDays } from 'lucide-react'

const TABS = [
  { id: 'recommendations', label: 'Recommendations', icon: Star },
  { id: 'accommodation', label: 'Accommodation', icon: BedDouble },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
]

export default function Tabs({ active, onChange }) {
  return (
    <div className="flex gap-1 border-b border-line">
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wide border-b-2 transition-colors ${
              isActive
                ? 'border-cyan text-cyan'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2} />
            {label}
          </button>
        )
      })}
    </div>
  )
}
