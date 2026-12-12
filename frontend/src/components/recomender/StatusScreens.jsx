// Show completed planning stages instead of an undifferentiated loading screen.
import { Check, Compass, ShieldAlert, Sparkles } from 'lucide-react'

export function PlanningProgress({ progress }) {
  if (!progress) return null
  return (
    <div role="status" aria-live="polite" className="rounded-xl border border-cyan/20 bg-panel2/50 p-4 text-left">
      <p className="text-sm text-ink">{progress.message || 'Planning your trip…'}</p>
      {!!progress.stages?.length && (
        <ol className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {progress.stages.map((stage) => (
            <li key={stage.id} aria-current={stage.status === 'running' ? 'step' : undefined}
              className={`flex items-center gap-2 text-xs ${stage.status === 'waiting' ? 'text-muted' : 'text-cyan'}`}>
              {stage.status === 'done' ? <Check className="h-3.5 w-3.5" aria-label="Complete" /> :
                <span className={`h-2 w-2 rounded-full bg-current ${stage.status === 'running' ? 'animate-pulse' : 'opacity-30'}`} />}
              {stage.label}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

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

export function LoadingState({ message = 'Planning your trip…', progress }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-20">
      <Compass className="h-8 w-8 text-cyan animate-spin" strokeWidth={1.5} />
      <p className="mt-4 font-display text-xl text-ink">{message}</p>
      <p className="mt-1 text-sm text-muted">
        The agents are checking flights, hotels, weather and routes…
      </p>
      {progress && <div className="mt-6 max-w-xl"><PlanningProgress progress={progress} /></div>}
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
