import { supabase } from '@/lib/supabase'

// Asks the server to confirm the App Store purchase and record it.
// Never throws: the app's own entitlement check still lets a buyer in, and the
// next visit tries again.
export async function syncSubscription() {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return false
    const res = await fetch('/api/sync-subscription', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
    return res.ok && (await res.json()).subscribed === true
  } catch (e) {
    console.error('Subscription sync failed:', e)
    return false
  }
}
