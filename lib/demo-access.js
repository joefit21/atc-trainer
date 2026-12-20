import { requireSubscribed } from '@/lib/require-auth'
import { DEMO_SCENARIOS } from '@/lib/demo-lab.mjs'

// For the routes the free demo uses. A subscriber's request is served as sent. Anyone
// else gets the demo only: our own copy of the sample scenario, and a small request.
const MAX_DEMO_CHARACTERS = 10000
const MAX_DEMO_CALLS = 8

const tooBig = () => ({ authError: Response.json({ error: 'Demo limit reached' }, { status: 413 }) })

export function withinDemoLimits({ scenario, ...rest }) {
  return JSON.stringify(rest).length <= MAX_DEMO_CHARACTERS &&
    [rest.calls, rest.exchanges].every(list => !list || list.length <= MAX_DEMO_CALLS)
}

// Returns { authError } to reject, or { body } to proceed. demoKey names the sample in DEMO_SCENARIOS.
export async function subscriberOrDemo(request, demoKey) {
  const { authError } = await requireSubscribed(request)
  const isDemo = request.headers.get('X-Demo-Request') === '1'
  if (authError && !isDemo) return { authError }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return { authError: Response.json({ error: 'Bad request' }, { status: 400 }) }
  }
  if (!authError) return { body }

  if (!withinDemoLimits(body)) return tooBig()
  return { body: { ...body, scenario: DEMO_SCENARIOS[demoKey] } }
}
