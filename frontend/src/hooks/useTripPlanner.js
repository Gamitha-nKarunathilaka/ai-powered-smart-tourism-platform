import { useState, useCallback , useEffect, useMemo} from 'react'
import { createPlan, submitApproval } from '../api.js'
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
 *   planTrip(query)              -> kicks off POST /api/plan
 *   decide(approved, feedback)   -> kicks off POST /api/approve
 *   reset()                      -> back to the demo trip
 */
export function useTripPlanner() {
  const [phase, setPhase] = useState('search')
  const [trip, setTrip] = useState(demoTrip)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const planTrip = useCallback(async (query) => {
    setPhase('loading')
    setError('')
    try {
      //catch data from backend 
      const payload = await createPlan(query)
      //pass the data to normalizeTripData function to convert it into a usable format
      setTrip(normalizeTripData(payload))
      setPhase('ready')
    } catch (err) {
      setError(err.message || 'Something went wrong reaching the planner.')
      setPhase('search')
    }
  }, [])

  const decide = useCallback(
    async (approved, feedback) => {
      if (!trip?.threadId || trip.isDemo) return
      setSubmitting(true)
      setError('')
      try {
        const payload = await submitApproval(trip.threadId, approved, feedback)
        // /api/approve doesn't echo thread_id back — carry it forward.
        setTrip(normalizeTripData({ ...payload, thread_id: trip.threadId }))
      } catch (err) {
        setError(err.message || 'Could not submit your decision. Try again.')
      } finally {
        setSubmitting(false)
      }
    },
    [trip?.threadId, trip?.isDemo]
  )

  const reset = useCallback(() => {
    setTrip(demoTrip)
    setError('')
    setPhase('search')
  }, [])

  return { phase, trip, error, submitting, planTrip, decide, reset }
}