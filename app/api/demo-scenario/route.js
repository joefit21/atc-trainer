import OpenAI from 'openai'
import { GROUND, IFR_DEMO, IFR_LANDING } from '@/lib/demo-clearances.mjs'
import { forSpeech } from '@/lib/speech'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// The sample clearances live in lib/demo-clearances.mjs. The practice lab's IFR demo and
// the home page's IFR sample are different clearances: the home page asks with for=landing.
const DEMO_SCENARIOS = { ground: GROUND, ifr: IFR_DEMO }

// Speech for each sample, kept while the server instance lives so repeat requests cost nothing
const audioCache = new Map()

async function sampleAudio(scenario) {
  if (!audioCache.has(scenario)) {
    const mp3 = await openai.audio.speech.create({
      model: 'tts-1',
      voice: 'onyx',
      input: forSpeech(scenario.clearance_text),
      speed: 1.1,
    })
    const base64 = Buffer.from(await mp3.arrayBuffer()).toString('base64')
    audioCache.set(scenario, `data:audio/mpeg;base64,${base64}`)
  }
  return audioCache.get(scenario)
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'ground'
  const scenario = type === 'ifr' && searchParams.get('for') === 'landing' ? IFR_LANDING : DEMO_SCENARIOS[type] || DEMO_SCENARIOS.ground

  try {
    return Response.json({ ...scenario, audio_url: await sampleAudio(scenario) })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
