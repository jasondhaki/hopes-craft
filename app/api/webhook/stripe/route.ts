import type Stripe from "stripe";
import { recordStripeSession, stripe } from "../../../../lib/stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return new Response("Webhook not configured", { status: 500 });
  }

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature ?? "", secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      await recordStripeSession(event.data.object);
    }
    return new Response("OK");
  } catch (error) {
    console.error("Stripe webhook failed:", error);
    return new Response("Error", { status: 500 }); // Stripe retries
  }
}
