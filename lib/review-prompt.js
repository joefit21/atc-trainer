import { Capacitor } from '@capacitor/core'
import { InAppReview } from '@capacitor-community/in-app-review'

// Asks for an App Store rating using Apple's own rating sheet, in the iOS app only.
//
// Call recordWin() each time the user finishes something worthwhile, then
// askForReview(minWins) at a calm moment right after it. We only ask when:
//   - it is the iOS app (the website and older app builds do nothing),
//   - the user has finished at least minWins things,
//   - their first win was over a day ago (they have had time to form an opinion),
//   - we have not asked in the last 90 days (Apple also caps it at 3 a year).
// Apple decides whether the sheet actually appears; we never see the answer.

const KEY = 'fl_review_prompt'
const ONE_DAY = 24 * 60 * 60 * 1000
const MIN_GAP = 90 * ONE_DAY

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {}
}

export function recordWin() {
  const state = load()
  state.wins = (state.wins || 0) + 1
  if (!state.first) state.first = Date.now()
  save(state)
}

export function askForReview(minWins) {
  try {
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('InAppReview')) return
    const state = load()
    const now = Date.now()
    if ((state.wins || 0) < minWins) return
    if (!state.first || now - state.first < ONE_DAY) return
    if (state.asked && now - state.asked < MIN_GAP) return
    state.asked = now
    save(state)
    InAppReview.requestReview().catch(() => {})
  } catch {}
}
