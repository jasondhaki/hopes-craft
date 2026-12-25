import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Clock, ShoppingBag } from "lucide-react";
import ClearCart from "../../../components/ClearCart";
import { getOrder } from "../../../lib/orders";
import { recordStripeSession, stripe } from "../../../lib/stripe";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

type Search = Promise<{ order_id?: string | string[]; session_id?: string | string[] }>;

// This page is public, so it shows the order's status and nothing about the customer.
export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Search }) {
  const { order_id, session_id } = await searchParams;

  let order = await getOrder(order_id);
  if (order?.paymentStatus === "unpaid" && typeof session_id === "string") {
    // The shopper can arrive before the webhook does, so ask Stripe directly.
    try {
      await recordStripeSession(await stripe().checkout.sessions.retrieve(session_id));
      order = await getOrder(order_id);
    } catch (error) {
      console.error("Could not confirm the Stripe session:", error);
    }
  }

  const paid = order?.paymentStatus === "paid";
  const confirmed = paid || order?.paymentMethod === "cod";
  const [title, message] = !order
    ? ["Order not found", "We could not find this order. If you were charged, please contact us and we will sort it out."]
    : paid
      ? ["Payment successful", "Thank you for supporting Hope's Craft and the sustainable artisans of Bangladesh. We are preparing your order."]
      : confirmed
        ? ["Order placed", "Thank you for supporting Hope's Craft. Please pay in cash when your order arrives."]
        : ["Confirming your payment", "We have not received the final confirmation yet. This can take a few minutes. Please do not pay again. Refresh this page, or contact us with the reference below."];

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] px-6 text-center bg-gray-50 pt-16 pb-24">
      {confirmed && <ClearCart />}
      <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-8 shadow-sm ${confirmed ? "bg-green-100 text-green-600" : "bg-jute-base text-forest-slate"}`}>
        {confirmed ? <CheckCircle size={48} strokeWidth={1.5} /> : <Clock size={48} strokeWidth={1.5} />}
      </div>

      <h1 className="font-serif text-4xl md:text-5xl font-bold text-forest-slate mb-4">{title}</h1>
      <p className="font-sans text-lg text-gray-600 mb-8 max-w-lg mx-auto leading-relaxed">{message}</p>

      {order && (
        <div className="font-sans mb-10 bg-white p-6 rounded-sm border border-gray-200 shadow-sm w-full max-w-md mx-auto">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Order reference (please save this)</p>
          <p className="text-xl font-bold text-forest-slate tracking-wide break-all">{order.orderNumber}</p>
        </div>
      )}

      <Link
        href={confirmed ? "/shop" : "/contact"}
        className="inline-flex items-center space-x-3 bg-forest-slate text-white px-8 py-4 rounded-sm font-sans font-bold uppercase tracking-widest text-xs hover:bg-terracotta transition-colors shadow-md"
      >
        {confirmed && <ShoppingBag size={18} />}
        <span>{confirmed ? "Continue Shopping" : "Contact Us"}</span>
      </Link>
    </div>
  );
}
