import { recordSslCommerzPayment } from "../../../../../lib/sslcommerz";

// Server-to-server notification: arrives even if the shopper closes the browser.
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    await recordSslCommerzPayment(form.get("val_id"));
    return new Response("OK");
  } catch (error) {
    console.error("SSLCommerz IPN failed:", error);
    return new Response("Error", { status: 500 });
  }
}
