import type { Metadata } from "next";
import CheckoutForm from "../../components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

const NOTICES: Record<string, string> = {
  cancelled: "Payment cancelled. Your cart is still here whenever you are ready.",
  failed: "The payment did not go through and your order is not confirmed. Please try again.",
};

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ payment?: string | string[] }> }) {
  const { payment } = await searchParams;
  return <CheckoutForm notice={typeof payment === "string" && Object.hasOwn(NOTICES, payment) ? NOTICES[payment] : ""} />;
}
