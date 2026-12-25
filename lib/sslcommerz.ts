import "server-only";
import { toMinorUnits, type CheckoutInput } from "./checkout";
import { recordPayment } from "./orders";

function config() {
  const { SSLCOMMERZ_STORE_ID: store_id, SSLCOMMERZ_STORE_PASSWORD: store_passwd, SSLCOMMERZ_IS_SANDBOX } = process.env;
  if (!store_id || !store_passwd) throw new Error("SSLCommerz credentials are not set");
  const host = SSLCOMMERZ_IS_SANDBOX === "true" ? "sandbox" : "securepay";
  return { credentials: { store_id, store_passwd }, base: `https://${host}.sslcommerz.com` };
}

// The URL and body carry the store password: never include them in an error or a log.
async function call(url: string, body?: URLSearchParams): Promise<Record<string, unknown>> {
  const response = await fetch(url, { method: body ? "POST" : "GET", body, cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`SSLCommerz responded with ${response.status}`);
  return response.json();
}

export async function createSslCommerzCheckout(options: {
  orderNumber: string;
  total: number;
  itemCount: number;
  customer: CheckoutInput["customer"];
  baseUrl: string;
}) {
  const { credentials, base } = config();
  const { customer } = options;
  const name = `${customer.firstName} ${customer.lastName}`.slice(0, 50);
  const street = customer.street.slice(0, 50);
  const city = customer.city.slice(0, 50);
  const callback = `${options.baseUrl}/api/checkout/sslcommerz/callback`;

  const result = await call(
    `${base}/gwprocess/v4/api.php`,
    new URLSearchParams({
      ...credentials,
      total_amount: options.total.toFixed(2),
      currency: "BDT",
      tran_id: options.orderNumber,
      success_url: callback,
      fail_url: callback,
      cancel_url: callback,
      ipn_url: `${options.baseUrl}/api/checkout/sslcommerz/ipn`,
      shipping_method: "Courier",
      num_of_item: String(options.itemCount),
      product_name: "Hope's Craft goods",
      product_category: "Handicraft",
      product_profile: "general",
      cus_name: name,
      cus_email: customer.email.slice(0, 50),
      cus_phone: customer.phone,
      cus_add1: street,
      cus_city: city,
      cus_postcode: customer.zip,
      cus_country: "Bangladesh",
      ship_name: name,
      ship_add1: street,
      ship_city: city,
      ship_postcode: customer.zip,
      ship_country: "Bangladesh",
    }),
  );
  if (result.status !== "SUCCESS" || typeof result.GatewayPageURL !== "string" || !result.GatewayPageURL) {
    throw new Error(`SSLCommerz refused the session: ${result.failedreason}`);
  }
  return result.GatewayPageURL;
}

/**
 * Anyone can post to the callback URLs, so nothing in the post is believed. The only
 * thing taken from it is val_id, which is looked up with SSLCommerz directly.
 */
export async function recordSslCommerzPayment(valId: unknown) {
  if (typeof valId !== "string" || !valId) return;
  const { credentials, base } = config();
  const payment = await call(
    `${base}/validator/api/validationserverAPI.php?${new URLSearchParams({ val_id: valId, ...credentials, v: "1", format: "json" })}`,
  );
  if (payment.status !== "VALID" && payment.status !== "VALIDATED") return;
  await recordPayment(payment.tran_id, {
    amountMinor: toMinorUnits(parseFloat(String(payment.currency_amount))),
    currency: String(payment.currency_type),
    method: "sslcommerz",
    transactionId: String(payment.bank_tran_id || payment.val_id),
    // SSLCommerz marks suspicious payments with a non-zero risk level; a person must check those.
    needsReview: String(payment.risk_level) !== "0",
  });
}
