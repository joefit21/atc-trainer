import { createClient } from '@supabase/supabase-js'

// Records an App Store purchase for the signed-in user, after confirming it with
// RevenueCat. The browser must never set is_subscribed itself. This only ever
// grants access, so web (Stripe) subscribers are unaffected.

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// The public key the iOS app already ships with. It can read a customer's purchases.
const RC_API_KEY = 'appl_tDPYfYHwQoiOXsOakSfWGJuIwjJ'

const inFuture = (date) => Boolean(date) && new Date(date) > new Date()

export async function POST(req) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '').trim()
  if (!token) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: { user }, error } = await supabase.auth.getUser(token)
  if (error || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${user.id}`, {
      headers: { Authorization: `Bearer ${RC_API_KEY}` },
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`RevenueCat responded ${res.status}`)

    const { subscriber } = await res.json()
    const access = subscriber?.entitlements?.['atc_access']
    // No expiry date means the access does not expire.
    const active = Boolean(access) && (
      access.expires_date === null ||
      inFuture(access.expires_date) ||
      inFuture(access.grace_period_expires_date)
    )
    if (!active) return Response.json({ subscribed: false })

    const { error: writeError } = await supabase
      .from('profiles')
      .upsert({ id: user.id, is_subscribed: true })
    if (writeError) throw writeError

    return Response.json({ subscribed: true })
  } catch (e) {
    console.error('Subscription sync error:', e)
    return Response.json({ error: 'Could not confirm the purchase' }, { status: 502 })
  }
}
