// Poll background jobs and stop stale updates when a new trip starts or the page unmounts.
import { useState, useCallback, useEffect, useRef } from 'react'
import { createPlanInBackground, submitApprovalInBackground } from '../api.js'
import { normalizeTripData } from '../utils/normalizeTripData.js'
import demoTrip from '../data/demoTrip.js'

/**
 * Owns the entire trip-planning lifecycle: kicking off a plan,
 * tracking loading/error state, and resuming the interrupted graph
 * with the human's approval decision.
 *
 * Starts pre-loaded with demoTrip (built from FALLBACK_STOPS in
 * constants.js) so the UI has something to show immediately, matching
 * the "Default demo journey is shown" helper text in the sidebar. The
 * first successful planTrip() call replaces it with real backend data
 * — after that, trip.isDemo is simply absent/false.
 *
 * Returned shape:
 *   phase       'search' | 'loading' | 'ready'
 *   trip        normalized trip data (see normalizeTripData), starts as demoTrip
 *   error       string | ''
 *   submitting  bool — true while an approval decision is in flight
 *   progress                     -> current planning stages
 *   planTrip(query)              -> queues POST /api/plan/jobs
 *   decide(approved, feedback)   -> queues POST /api/approve/jobs
 *   reset()                      -> back to the demo trip
 */
export function useTripPlanner() {
  const [phase, setPhase] = useState('search')
  const [trip, setTrip] = useState(demoTrip)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [progress, setProgress] = useState(null)
  const activeRequest = useRef(null)

  useEffect(() => () => activeRequest.current?.abort(), [])

  const planTrip = useCallback(async (query) => {
    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setPhase('loading')
    setTrip(null)
    setError('')
    setSubmitting(false)
    setProgress({ message: 'Your trip is queued', stages: [] })
    try {
      const payload = await createPlanInBackground(query, 'demo_user', {
        signal: controller.signal,
        onProgress: (job) => {
          if (controller.signal.aborted) return
          if (job.progress?.message) setProgress(job.progress)
          const partial = job.progress?.partial_payload
          if (partial?.result?.map_results?.nearby_attractions?.length) {
            setTrip(normalizeTripData(partial))
          }
        },
      })
      if (controller.signal.aborted) return
      setTrip(normalizeTripData(payload))
      setPhase('ready')
    } catch (err) {
      if (controller.signal.aborted) return
      setTrip(null)
      setError(err.message || 'Something went wrong reaching the planner.')
      setPhase('search')
    }
  }, [])

  const decide = useCallback(
    async (approved, feedback) => {
      if (!trip?.threadId || trip.isDemo || !trip.waitingForApproval || submitting) return
      activeRequest.current?.abort()
      const controller = new AbortController()
      activeRequest.current = controller
      setSubmitting(true)
      setError('')
      setProgress({ message: 'Preparing your final plan…', stages: [] })
      try {
        const payload = await submitApprovalInBackground(trip.threadId, approved, feedback, {
          signal: controller.signal,
          onProgress: (job) => {
            if (!controller.signal.aborted && job.progress?.message) setProgress(job.progress)
          },
        })
        if (controller.signal.aborted) return
        setTrip(normalizeTripData({ ...payload, thread_id: trip.threadId }))
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err.message || 'Could not submit your decision. Try again.')
      } finally {
        if (!controller.signal.aborted) setSubmitting(false)
      }
    },
    [trip, submitting]
  )

  const reset = useCallback(() => {
    activeRequest.current?.abort()
    setProgress(null)
    setSubmitting(false)
    setTrip(demoTrip)
    setError('')
    setPhase('search')
  }, [])

  return { phase, trip, error, submitting, progress, planTrip, decide, reset }
}
