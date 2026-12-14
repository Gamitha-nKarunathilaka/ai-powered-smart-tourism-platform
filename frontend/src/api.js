// Queue helpers add stage updates while retaining the original synchronous helpers.
const BASE = import.meta.env?.VITE_API_BASE_URL || '/api'

async function postJSON(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  let payload
  try {
    payload = await res.json()
  } catch {
    throw new Error(`Server returned a non-JSON response (${res.status})`)
  }

  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status})`)
  }

  return payload
}

export function createPlan(query, userId = 'demo_user') {
  return postJSON('/plan', { query, user_id: userId })
}

export function submitApproval(threadId, approved, feedback = '') {
  return postJSON('/approve', { thread_id: threadId, approved, feedback })
}

async function jobJSON(path, { body, signal } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
    cache: 'no-store',
  })
  let payload
  try {
    payload = await res.json()
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error(`Server returned a non-JSON response (${res.status})`, { cause: error })
  }
  if (!res.ok) throw new Error(payload?.error || `Request failed (${res.status})`)
  return payload
}

function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    const onAbort = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

export async function waitForJob(jobId, {
  onProgress, signal, pollIntervalMs = 1500, timeoutMs = 16 * 60 * 1000,
} = {}) {
  const controller = new AbortController()
  let timedOut = false
  const onAbort = () => controller.abort(signal.reason)
  if (signal?.aborted) onAbort()
  else signal?.addEventListener('abort', onAbort, { once: true })
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  try {
    while (true) {
      const job = await jobJSON(`/jobs/${encodeURIComponent(jobId)}`, { signal: controller.signal })
      onProgress?.(job)
      if (job.status === 'failed') throw new Error(job.error || 'Trip planning failed.')
      if (job.status === 'succeeded') return job.payload
      await pause(pollIntervalMs, controller.signal)
    }
  } catch (error) {
    if (timedOut) throw new Error('Planning is taking longer than expected. Your job may still be running.', { cause: error })
    throw error
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

export async function createPlanInBackground(query, userId = 'demo_user', options = {}) {
  const job = await jobJSON('/plan/jobs', {
    body: { query, user_id: userId }, signal: options.signal,
  })
  options.onProgress?.(job)
  return waitForJob(job.job_id, options)
}

export async function submitApprovalInBackground(threadId, approved, feedback = '', options = {}) {
  const job = await jobJSON('/approve/jobs', {
    body: { thread_id: threadId, approved, feedback }, signal: options.signal,
  })
  options.onProgress?.(job)
  return waitForJob(job.job_id, options)
}

export async function sendTravelMessage(message, threadId, signal) {
  const res = await fetch(BASE.replace(/\/$/, '') + '/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, thread_id: threadId }),
    signal,
  })
  const result = await res.json().catch(() => null)
  if (res.status === 422) throw new Error('Check your request length or start a new chat.')
  if (!res.ok || !result?.answer || !result.thread_id)
    throw new Error(result?.detail || 'Cannot reach TravelAgent. Check FastAPI on port 8000.')
  return result
}
