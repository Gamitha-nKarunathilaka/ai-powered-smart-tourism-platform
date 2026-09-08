// const BASE = '/api'  <- මෙන්න මේක වෙනස් කරන්න
const BASE = 'http://127.0.0.1:8000/api'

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