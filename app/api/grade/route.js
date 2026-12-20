import Anthropic from '@anthropic-ai/sdk'
import { requireSubscribed } from '@/lib/require-auth'
import { gradeClearance } from '@/lib/clearance-grading.mjs'
import { withinDemoLimits } from '@/lib/demo-access'
import { IFR_DEMO } from '@/lib/demo-clearances.mjs'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// IFR clearance and ground taxi clearance readbacks. The model only quotes the words that need a
// phonetic ear (destination, routing, taxi route); every number is checked in code and the score
// and feedback are worked out in code (lib/clearance-grading.mjs), so a missing callsign always
// costs the same and a score can never contradict its feedback.
export async function POST(request) {
  try {
    const body = await request.json()
    let { clearance_text, readback_text, scenario_type, callsign } = body

    const { authError } = await requireSubscribed(request)
    if (authError) {
      if (!body.is_demo) return authError
      if (!withinDemoLimits(body)) return Response.json({ error: 'Demo limit reached' }, { status: 413 })
      // The demo grades only its own sample clearance
      ;({ clearance_text, callsign } = IFR_DEMO)
      scenario_type = 'ifr'
    }

    const result = await gradeClearance({ anthropic, clearance_text, readback_text, scenario_type, callsign })
    return Response.json(result)
  } catch (error) {
    console.error('Grade API error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
