import { createClient } from '@supabase/supabase-js'

// Server only. The Stripe customer that belongs to this login, if any.
// A matching email is not enough: new accounts are not email-confirmed, so anyone can
// sign up with an unused address. The customer must carry this login's id, or be the one
// saved on its profile after a payment.
export async function ownCustomer(stripe, user) {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  const profiles = await Promise.all(['profiles', 'checkride_profiles'].map(table =>
    supabase.from(table).select('stripe_customer_id').eq('id', user.id).maybeSingle()))
  const saved = profiles.map(p => p.data?.stripe_customer_id).filter(Boolean)
  const { data } = await stripe.customers.list({ email: user.email, limit: 10 })
  return data.find(c => c.metadata?.supabase_uid === user.id || saved.includes(c.id)) ?? null
}
