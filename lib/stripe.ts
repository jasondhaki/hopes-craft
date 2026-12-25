import "server-only";
import Stripe from "stripe";
import { SHIPPING, toMinorUnits } from "./checkout";
import { recordPayment } from "./orders";

let client: Stripe | undefined;
/** Created on first use, so a missing key breaks card payments and not the whole build. */
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY));
}

export async function createStripeCheckout(options: {
  orderNumber: string;
  email: string;
  lines: { name: string; quantity: number; price: number }[];
  baseUrl: string;
}) {
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: options.email,
    client_reference_id: options.orderNumber,
    metadata: { orderNumber: options.orderNumber },
    integration_identifier: "hopes_craft_checkout_qmzkvtxe",
    line_items: options.lines.map((line) => ({
      quantity: line.quantity,
      price_data: { currency: "usd", unit_amount: toMinorUnits(line.price), product_data: { name: line.name } },
    })),
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: "International shipping",
          fixed_amount: { amount: toMinorUnits(SHIPPING.USD), currency: "usd" },
        },
      },
    ],
    success_url: `${options.baseUrl}/checkout/success?order_id=${options.orderNumber}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${options.baseUrl}/checkout?payment=cancelled`,
  });
  if (!session.url) throw new Error("Stripe returned no checkout URL");
  return session.url;
}

/** The session must come from Stripe itself: a verified webhook or a direct API call. */
export async function recordStripeSession(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") return;
  await recordPayment(session.metadata?.orderNumber, {
    amountMinor: session.amount_total ?? NaN,
    currency: (session.currency ?? "").toUpperCase(),
    method: "stripe",
    transactionId: typeof session.payment_intent === "string" ? session.payment_intent : session.id,
  });
}
