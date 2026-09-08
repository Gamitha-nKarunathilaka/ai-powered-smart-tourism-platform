import { useState } from 'react'
import {
  Sparkles, ChevronDown, ArrowRight, MapPinned,
  Plane, Mountain, Landmark, TreePine, Sun, Fish, Sunset,
} from 'lucide-react'



const INTERESTS = [
  { id: 'beach', label: 'BEACH LIFE', emoji: '🏖️', badge: 'bg-amber-400/15', queryText: 'beaches and surfing' },
  { id: 'mountain', label: 'MOUNTAIN HIKING', emoji: '⛰️', badge: 'bg-slate-400/15', queryText: 'hiking and mountains' },
  { id: 'culture', label: 'CULTURAL HERITAGE', emoji: '🏛️', badge: 'bg-indigo-400/15', queryText: 'cultural heritage and historic places' },
  { id: 'wildlife', label: 'WILDLIFE SAFARI', emoji: '🐘', badge: 'bg-emerald-400/15', queryText: 'wildlife safari and national parks' },
]

const STYLES = ['Solo', 'Couple', 'Family', 'Friends']
const TRANSPORTS = ['Car', 'Train', 'Bus', 'Tuk-tuk', 'Any']
const DAY_ICONS = [Plane, Mountain, Landmark, TreePine, Sun, Fish, Sunset]

function buildQuery(fields) {
  const parts = [fields.query.trim()]
  if (fields.startLocation || fields.endLocation) {
    parts.push(`Starting from ${fields.startLocation || 'anywhere'} to ${fields.endLocation || 'anywhere'}.`)
  }
  if (fields.date) parts.push(`Traveling on ${fields.date}.`)
  if (fields.days) parts.push(`${fields.days} days trip.`)
  if (fields.travelers) parts.push(`${fields.travelers} traveler(s).`)
  if (fields.transport) parts.push(`Prefer traveling by ${fields.transport.toLowerCase()}.`)
  if (fields.interests.length) {
    parts.push(
      `Interested in ${fields.interests.map((i) => INTERESTS.find((x) => x.id === i)?.queryText).join(', ')}.`
    )
  }
  if (fields.style) parts.push(`Traveling ${fields.style.toLowerCase()}.`)
  return parts.filter(Boolean).join(' ')
}

export default function Sidebar({ onSubmit, loading, days, activeDay, onSelectDay, onViewItinerary }) {
  const [query, setQuery] = useState('')
  const [startLocation, setStartLocation] = useState('')
  const [endLocation, setEndLocation] = useState('')
  const [date, setDate] = useState('')
  const [tripDays, setTripDays] = useState(3)
  const [travelers, setTravelers] = useState(2)
  const [transport, setTransport] = useState('Car')
  const [weatherOpt, setWeatherOpt] = useState(true)
  const [interests, setInterests] = useState([])
  const [style, setStyle] = useState('Solo')

  const toggleInterest = (id) =>
    setInterests((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  const submit = () => {
    if (!query.trim() || loading) return
    onSubmit(
      buildQuery({ query, startLocation, endLocation, date, days: tripDays, travelers, transport, interests, style })
    )
  }

  return (
    <aside className="w-[300px] shrink-0 bg-slate-900 border-r border-white/[0.06] overflow-y-auto scrollbar-none">
      {/* Brand strip */}
      <div className="flex items-center mt-3 gap-2 px-5 py-4 border-b border-white/[0.06]">
        <Sparkles className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
        <h1 className="text-sm font-bold text-white tracking-wide">AI TRAVEL PLANNER</h1>
      </div>
      <div className="p-5">
       
        {/* Step 1 */}
        <SectionLabel step="STEP 1:" title="TRIP DETAILS" />

        <div className="space-y-3.5 mb-7">
          <label className="block">
            <span className="text-[10px] text-white/40 uppercase tracking-wider mb-1.5 block">
              What are you looking for?
            </span>
            <textarea
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="I want surfing places in Sri Lanka"
              className="w-full rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2.5 text-xs text-white placeholder:text-white/25 outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition-colors resize-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Start Location">
              <input
                value={startLocation}
                onChange={(e) => setStartLocation(e.target.value)}
                className="input-field"
              />
            </Field>
            <Field label="End Location">
              <input
                value={endLocation}
                onChange={(e) => setEndLocation(e.target.value)}
                className="input-field"
              />
            </Field>
          </div>

          <Field label="Travel Date">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field [color-scheme:dark]"
            />
          </Field>

          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Total Days">
              <input
                type="number"
                min={1}
                value={tripDays}
                onChange={(e) => setTripDays(e.target.value)}
                className="input-field"
              />
            </Field>
            <Field label="Travelers">
              <input
                type="number"
                min={1}
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
                className="input-field"
              />
            </Field>
          </div>

          <Field label="Transport Type">
            <div className="relative">
              <select
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="input-field appearance-none pr-8"
              >
                {TRANSPORTS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-white/40 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </Field>

          {/* Weather optimization toggle */}
          <label className="flex items-center justify-between rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2.5 text-xs text-white/70 cursor-pointer">
            <span>Use weather optimization</span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={weatherOpt}
                onChange={(e) => setWeatherOpt(e.target.checked)}
                className="peer sr-only"
              />
              <span className="h-5 w-9 rounded-full bg-white/15 peer-checked:bg-cyan-400 transition-colors" />
              <span className="absolute left-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
            </span>
          </label>
        </div>

        {/* Step 2 */}
        <SectionLabel step="STEP 2:" title="YOUR INTERESTS" />
        <div className="grid grid-cols-2 gap-2.5 mb-7">
          {INTERESTS.map(({ id, label, emoji, badge }) => {
            const active = interests.includes(id)
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleInterest(id)}
                className={`h-[76px] rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-cyan-400/10 border-cyan-400 shadow-[0_0_0_1px_rgba(34,211,238,0.15),0_0_16px_rgba(34,211,238,0.15)]'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                }`}
              >
                <span className={`h-8 w-8 rounded-lg flex items-center justify-center text-base ${active ? 'bg-cyan-400/20' : badge}`}>
                  {emoji}
                </span>
                <span className={`text-[10px] leading-tight font-bold uppercase tracking-wide ${active ? 'text-cyan-200' : 'text-white/60'}`}>
                  {label}
                </span>
              </button>
            )
          })}
        </div>

        {/* Step 3 */}
        <SectionLabel step="STEP 3:" title="TRAVEL STYLE" />
        <div className="grid grid-cols-2 gap-2.5 mb-6">
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              className={`rounded-full py-2 text-xs font-medium border transition-all ${
                style === s
                  ? 'border-cyan-400 bg-cyan-400/10 text-cyan-200'
                  : 'border-white/10 text-white/50 hover:bg-white/[0.05] hover:border-white/20'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          onClick={submit}
          disabled={!query.trim() || loading}
          className="w-full rounded-xl bg-cyan-400 text-[#06111f] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] flex justify-center items-center gap-2 shadow-[0_0_24px_rgba(34,211,238,0.35)] hover:bg-cyan-300 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
        >
          {loading ? 'GENERATING…' : 'GENERATE AI ITINERARY'}
          {!loading && <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />}
        </button>
        <p className="mt-2.5 text-[10px] text-white/35 leading-relaxed">
          Describe your trip above — the AI agents plan flights, hotels, weather and a full itinerary.
        </p>

        {/* Generated day list — comes from trip.itinerary.days via App.jsx */}
        {days?.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/[0.06]">
            <div className="rounded-xl bg-white/[0.025] border border-white/[0.07] overflow-hidden">
              {days.map((d, i) => {
                const Icon = DAY_ICONS[i % DAY_ICONS.length]
                const active = d.day === activeDay
                return (
                  <button
                    key={d.day}
                    onClick={() => onSelectDay(d.day)}
                    className={`w-full flex items-center gap-2.5 px-3 py-3 border-b border-white/[0.05] last:border-none text-left transition-colors ${
                      active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.035]'
                    }`}
                  >
                    <span className={`text-[11px] flex-1 truncate ${active ? 'text-cyan-200' : 'text-white/70'}`}>
                      Day {d.day}: {d.title}
                    </span>
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-cyan-300' : 'text-white/35'}`} strokeWidth={1.75} />
                  </button>
                )
              })}
            </div>
            <button
              onClick={onViewItinerary}
              className="w-full mt-3 h-10 rounded-lg border border-white/10 bg-white/[0.03] text-white/80 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-white/[0.07] hover:border-white/20 transition-colors"
            >
              <MapPinned className="h-3.5 w-3.5" strokeWidth={1.75} />
              View Full Itinerary
              <ArrowRight className="h-3 w-3" strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

function SectionLabel({ step, title }) {
  return (
    <div className="mb-3">
      <p className="text-[10px] font-bold tracking-[0.14em] text-cyan-400">{step}</p>
      <p className="text-[13px] font-bold text-white mt-0.5">{title}</p>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-[10px] text-white/40 uppercase tracking-wider mb-1.5">{label}</label>
      {children}
    </div>
  )
}