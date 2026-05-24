import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Price IDs — map plan+billing to Stripe Price IDs
// These are created automatically as one-time prices via Stripe API
const PRICES = {
  pro_monthly:     { amount: 49900, interval: 'month', name: 'GEMAILLA AI Pro — Mensual' },
  pro_annual:      { amount: 499000, interval: 'year',  name: 'GEMAILLA AI Pro — Anual' },
  enterprise_monthly: { amount: 129900, interval: 'month', name: 'GEMAILLA AI Enterprise — Mensual' },
  enterprise_annual:  { amount: 1299000, interval: 'year',  name: 'GEMAILLA AI Enterprise — Anual' },
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan, billing, success_url, cancel_url } = await req.json();

    if (!plan || !billing) {
      return Response.json({ error: 'plan y billing son requeridos' }, { status: 400 });
    }

    const key = `${plan}_${billing}`;
    const priceConfig = PRICES[key];
    if (!priceConfig) {
      return Response.json({ error: `Plan inválido: ${key}` }, { status: 400 });
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: 'mxn',
            product_data: { name: priceConfig.name },
            unit_amount: priceConfig.amount,
            recurring: { interval: priceConfig.interval },
          },
          quantity: 1,
        },
      ],
      metadata: {
        user_email: user.email,
        plan,
        billing,
      },
      success_url: success_url || `${req.headers.get('origin')}/subscriptions?success=1`,
      cancel_url: cancel_url || `${req.headers.get('origin')}/subscriptions?cancelled=1`,
    });

    return Response.json({ url: session.url, session_id: session.id });

  } catch (error) {
    console.error('Stripe error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});