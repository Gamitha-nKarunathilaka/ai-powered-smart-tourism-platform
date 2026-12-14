import { useState, useCallback, useEffect, useRef } from 'react'
import { sendTravelMessage } from '../api.js'
import demoTrip from '../data/demoTrip.js'

export function useTripPlanner() {
  const [trip, setTrip] = useState(demoTrip)
  const [error, setError] = useState('')
  const [phase, setPhase] = useState('search')
  const active = useRef(null)
  useEffect(() => () => active.current?.abort(), [])

  const planTrip = useCallback(async (query) => {
    if (!query.trim() || active.current) return
    const controller = new AbortController()
    active.current = controller
    setPhase('loading')
    setError('')
    if (!trip?.live) setTrip(null)
    try {
      const data = await sendTravelMessage(query, trip?.live ? trip.threadId : null, controller.signal)
      if (controller.signal.aborted) return
      setTrip({ live: true, threadId: data.thread_id, query, ...data })
      setPhase('ready')
    } catch (err) {
      if (controller.signal.aborted) return
      setError(err.message)
      setPhase('search')
    } finally {
      if (active.current === controller) active.current = null
    }
  }, [trip])

  function reset() {
    active.current?.abort()
    active.current = null
    setTrip(null)
    setPhase('search')
    setError('')
  }
  return { phase, trip, error, planTrip, reset }
}
