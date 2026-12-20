import Stripe from 'stripe'
import { getUser } from '@/lib/request-user'
import { ownCustomer } from '@/lib/billing-customer'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function POST(req) {
  try {
    // The buyer is whoever is signed in. An email or user id sent by the page is ignored:
    // it could attach this checkout to someone else's billing account.
    const user = await getUser(req)
    if (!user) return Response.json({ error: 'Please log in again to continue.' }, { status: 401 })
    const userId = user.id
    const email = user.email
    const { plan } = await req.json()

    const priceId = plan === '6mo'
      ? process.env.BUNDLE_6MO_STRIPE_PRICE_ID
      : plan === 'annual'
        ? process.env.BUNDLE_ANNUAL_STRIPE_PRICE_ID
        : process.env.BUNDLE_STRIPE_PRICE_ID

    // Check for existing Stripe customer to avoid duplicates
    const customer = await ownCustomer(stripe, user)
      ?? await stripe.customers.create({
          email,
          metadata: { supabase_uid: userId },
        })

    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { userId, product: 'bundle' },
      subscription_data: { metadata: { product: 'bundle' } },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/payment-success?bundle=1`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/signup`,
    })

    return Response.json({ url: session.url })
  } catch (err) {
    console.error(err)
    return Response.json({ error: err.message }, { status: 500 })
  }
}
