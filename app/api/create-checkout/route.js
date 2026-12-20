import Stripe from 'stripe'
import { getUser } from '@/lib/request-user'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function POST(request) {
  try {
    // The buyer is whoever is signed in. An email or user id sent by the page is ignored:
    // it could attach this checkout to someone else's billing account.
    const user = await getUser(request)
    if (!user) return Response.json({ error: 'Please log in again to continue.' }, { status: 401 })
    const userId = user.id
    const email = user.email
    const { region, plan } = await request.json()

    const basePriceId = region === 'india'
      ? process.env.INDIA_STRIPE_PRICE_ID
      : region === 'uae'
        ? process.env.UAE_STRIPE_PRICE_ID
        : process.env.STRIPE_PRICE_ID

    const priceId = plan === '6mo'
      ? process.env.ATC_6MO_STRIPE_PRICE_ID
      : plan === 'annual'
        ? process.env.ATC_ANNUAL_STRIPE_PRICE_ID
        : basePriceId

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: email,
      line_items: [
        {
          price: priceId,
          quantity: 1
        }
      ],
      allow_promotion_codes: true,
      metadata: { userId, product: 'atc' },
      subscription_data: { metadata: { product: 'atc' } },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/signup`
    })

    return Response.json({ url: session.url })

  } catch (error) {
    console.error('Checkout error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
