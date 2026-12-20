import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function POST(request) {
  try {
    const { userId, email, region, plan } = await request.json()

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
