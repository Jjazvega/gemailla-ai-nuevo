import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    let event;
    if (WEBHOOK_SECRET && signature) {
      event = await stripe.webhooks.constructEventAsync(body, signature, WEBHOOK_SECRET);
    } else {
      event = JSON.parse(body);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const { user_email, plan, billing } = session.metadata || {};

      if (user_email && plan) {
        const today = new Date();
        const endDate = new Date(today);
        endDate.setMonth(endDate.getMonth() + (billing === 'annual' ? 12 : 1));

        const existing = await base44.asServiceRole.entities.Subscription.filter({
          user_email
        });

        const subData = {
          user_email,
          plan,
          billing_cycle: billing || 'monthly',
          start_date: today.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          status: 'active',
          description: `Stripe session: ${session.id}`,
        };

        if (existing && existing.length > 0) {
          await base44.asServiceRole.entities.Subscription.update(existing[0].id, subData);
        } else {
          await base44.asServiceRole.entities.Subscription.create(subData);
        }

        console.log(`Subscription activated for ${user_email}: ${plan} (${billing})`);
      }
    }

    if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object;
      const customer = await stripe.customers.retrieve(sub.customer);
      const userEmail = customer.email;

      if (userEmail) {
        const existing = await base44.asServiceRole.entities.Subscription.filter({ user_email: userEmail });
        if (existing && existing.length > 0) {
          await base44.asServiceRole.entities.Subscription.update(existing[0].id, { status: 'cancelled' });
        }
      }
    }

    return Response.json({ received: true });

  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 400 });
  }
});