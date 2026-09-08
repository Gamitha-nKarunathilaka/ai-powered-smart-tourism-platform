import { Sunrise, Sun, Sunset, Plane, Cloud, CloudRain, Wallet, CheckCircle2, TriangleAlert } from 'lucide-react'

const timeIcon = (time = '') => {
  const t = time.toLowerCase()
  if (t.includes('morning')) return Sunrise
  if (t.includes('evening')) return Sunset
  return Sun
}

const weatherIcon = (condition = '') => (condition.toLowerCase().includes('rain') ? CloudRain : Cloud)

export default function ItineraryPanel({ itinerary, weather, budget, activeDay, onSelectDay }) {
  const current = itinerary.days.find((d) => d.day === activeDay) || itinerary.days[0]
  const WeatherIcon = weatherIcon(weather.currentCondition)

  if (!current) {
    return <p className="py-10 text-center text-sm text-muted">No itinerary days available.</p>
  }

  return (
    <div className="py-4 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
      <div>
        {itinerary.transportation && (
          <p className="flex items-center gap-2 text-xs text-muted mb-4">
            <Plane className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            {itinerary.transportation}
          </p>
        )}

        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {itinerary.days.map((d) => (
            <button
              key={d.day}
              onClick={() => onSelectDay(d.day)}
              className={`shrink-0 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                d.day === current.day
                  ? 'border-cyan bg-cyan/10 text-cyan'
                  : 'border-line text-muted hover:border-line/60 hover:text-ink'
              }`}
            >
              Day {d.day}
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-line bg-panel p-5">
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <p className="font-display text-lg font-semibold text-ink">{current.title}</p>
            <span className="text-[10px] font-mono uppercase tracking-wide text-muted">
              Day {current.day} of {itinerary.days.length}
            </span>
          </div>

          <ol className="mt-5 relative border-l border-line ml-2.5">
            {current.activities.map((act, i) => {
              const Icon = timeIcon(act.time)
              return (
                <li key={i} className="relative pl-7 pb-6 last:pb-0">
                  <span className="absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-cyan/15 text-cyan border border-cyan/30">
                    <Icon className="h-3 w-3" strokeWidth={2} />
                  </span>
                  <p className="text-[10px] font-mono uppercase tracking-wide text-cyan">{act.time}</p>
                  <p className="mt-1 text-sm text-ink/85 leading-relaxed">{act.description}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      {/* Right rail: weather + budget */}
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center gap-2 text-cyan">
            <WeatherIcon className="h-4 w-4" strokeWidth={1.75} />
            <p className="text-[10px] font-mono uppercase tracking-wide">Weather</p>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-ink">{weather.currentTemperature}</p>
          <p className="text-xs text-muted capitalize">{weather.currentCondition}</p>
          {itinerary.weatherSummary && (
            <p className="mt-3 text-[11px] text-muted leading-relaxed">{itinerary.weatherSummary}</p>
          )}
        </div>

        <div className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan">
              <Wallet className="h-4 w-4" strokeWidth={1.75} />
              <p className="text-[10px] font-mono uppercase tracking-wide">Budget</p>
            </div>
            <span className={`flex items-center gap-1 text-[10px] font-medium ${budget.feasible ? 'text-green' : 'text-rose'}`}>
              {budget.feasible ? <CheckCircle2 className="h-3 w-3" strokeWidth={2} /> : <TriangleAlert className="h-3 w-3" strokeWidth={2} />}
              {budget.feasible ? 'Feasible' : 'Tight'}
            </span>
          </div>
          {itinerary.budgetSummary && (
            <p className="mt-2 text-[11px] text-muted leading-relaxed">{itinerary.budgetSummary}</p>
          )}
          <div className="mt-3 space-y-2 border-t border-line pt-3">
            {budget.categories.map((c) => (
              <div key={c.name} className="flex justify-between gap-2 text-[11px]">
                <span className="text-ink/80 font-medium shrink-0">{c.name}</span>
                <span className="text-muted text-right">{c.estimatedCost}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
