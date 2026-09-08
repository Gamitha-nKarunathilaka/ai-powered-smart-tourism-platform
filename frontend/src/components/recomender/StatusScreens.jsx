import { Compass, ShieldAlert, Sparkles } from 'lucide-react'

export function EmptyState() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-20">
      <Sparkles className="h-8 w-8 text-cyan/60" strokeWidth={1.5} />
      <p className="mt-4 font-display text-xl text-ink">Fill in your trip details</p>
      <p className="mt-1 text-sm text-muted max-w-sm">
        Use the panel on the left to describe your trip, then generate an AI itinerary.
      </p>
    </div>
  )
}

export function LoadingState({ message = 'Planning your trip…' }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-20">
      <Compass className="h-8 w-8 text-cyan animate-spin" strokeWidth={1.5} />
      <p className="mt-4 font-display text-xl text-ink">{message}</p>
      <p className="mt-1 text-sm text-muted">
        The agents are checking flights, hotels, weather and routes…
      </p>
    </div>
  )
}

export function BlockedState({ reason }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-20">
      <ShieldAlert className="h-8 w-8 text-rose" strokeWidth={1.5} />
      <p className="mt-4 font-display text-xl text-ink">We couldn't plan that trip</p>
      <p className="mt-2 max-w-md text-sm text-muted leading-relaxed">{reason}</p>
    </div>
  )
}
