// Run with node --test frontend/tests/planning-api.test.mjs; no browser/providers needed.
import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import {
  createPlan, createPlanInBackground, submitApproval, submitApprovalInBackground, waitForJob,
} from '../src/api.js'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

function reply(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => payload }
}

test('background plan polls stages then returns the original result envelope', async () => {
  const payload = { thread_id: 'thread-1', result: { itinerary: {} }, waiting_for_approval: true }
  const responses = [
    reply({ job_id: 'job-1', status: 'queued' }, 202),
    reply({ status: 'running', progress: { message: 'Finding places' } }),
    reply({ status: 'succeeded', payload }),
  ]
  const calls = [], updates = []
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    return responses.shift()
  }
  const result = await createPlanInBackground('Ella', 'user', {
    pollIntervalMs: 0, onProgress: value => updates.push(value),
  })
  assert.deepEqual(result, payload)
  assert.ok(calls[0].url.endsWith('/plan/jobs'))
  assert.deepEqual(JSON.parse(calls[0].options.body), { query: 'Ella', user_id: 'user' })
  assert.ok(calls[1].url.endsWith('/jobs/job-1'))
  assert.equal(updates[1].progress.message, 'Finding places')
  assert.equal(calls.length, 3)
})

test('approval keeps the original thread and feedback', async () => {
  const payload = { thread_id: 'same-thread', result: { final_response: {} }, waiting_for_approval: false }
  let submitted
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/approve/jobs')) {
      submitted = JSON.parse(options.body)
      return reply({ job_id: 'approve-1' }, 202)
    }
    return reply({ status: 'succeeded', payload })
  }
  assert.deepEqual(await submitApprovalInBackground('same-thread', false, 'Cheaper'), payload)
  assert.deepEqual(submitted, { thread_id: 'same-thread', approved: false, feedback: 'Cheaper' })
})

test('failed jobs and queue outages surface meaningful errors', async () => {
  globalThis.fetch = async () => reply({ status: 'failed', error: 'Trip planning failed.' })
  await assert.rejects(waitForJob('job'), /Trip planning failed/)
  globalThis.fetch = async () => reply({ error: 'Planning service is unavailable.' }, 503)
  await assert.rejects(createPlanInBackground('Ella'), /Planning service is unavailable/)
})

test('unknown jobs stop polling', async () => {
  let calls = 0
  globalThis.fetch = async () => { calls++; return reply({ error: 'Job not found or expired' }, 404) }
  await assert.rejects(waitForJob('missing'), /not found or expired/)
  assert.equal(calls, 1)
})

test('aborting stops an active polling wait without another request', async () => {
  const controller = new AbortController()
  let calls = 0
  globalThis.fetch = async () => { calls++; return reply({ status: 'running' }) }
  const pending = waitForJob('job', {
    signal: controller.signal, pollIntervalMs: 5000,
    onProgress: () => queueMicrotask(() => controller.abort()),
  })
  await assert.rejects(pending, error => error.name === 'AbortError')
  assert.equal(calls, 1)
})

test('polling deadline stops an unfinished job', async () => {
  globalThis.fetch = async () => reply({ status: 'running' })
  await assert.rejects(waitForJob('job', { timeoutMs: 5, pollIntervalMs: 5000 }), /longer than expected/)
})

test('legacy helpers still call synchronous endpoints', async () => {
  const calls = []
  globalThis.fetch = async (url, options) => { calls.push({ url, options }); return reply({ result: {} }) }
  await createPlan('Ella')
  await submitApproval('thread', true)
  assert.ok(calls[0].url.endsWith('/plan'))
  assert.ok(calls[1].url.endsWith('/approve'))
  assert.equal(JSON.parse(calls[1].options.body).thread_id, 'thread')
})
