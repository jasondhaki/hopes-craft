import { NextResponse } from "next/server";
import { recordSslCommerzPayment } from "../../../../../lib/sslcommerz";

// The shopper's browser is posted here after paying, failing or cancelling.
export async function POST(request: Request) {
  const base = process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin;
  const redirect = (path: string) => NextResponse.redirect(new URL(path, base), 303);

  const form = await request.formData().catch(() => null);
  const status = form?.get("status");
  if (status !== "VALID" && status !== "VALIDATED") {
    return redirect(`/checkout?payment=${status === "CANCELLED" ? "cancelled" : "failed"}`);
  }

  try {
    await recordSslCommerzPayment(form?.get("val_id"));
  } catch (error) {
    // The IPN will retry. The success page shows the payment as pending until then.
    console.error("SSLCommerz callback failed:", error);
  }
  return redirect(`/checkout/success?order_id=${encodeURIComponent(String(form?.get("tran_id") ?? ""))}`);
}
