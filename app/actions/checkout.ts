"use server";

import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { CheckoutError, parseCheckout, priceOrder, type PricedProduct } from "../../lib/checkout";
import { fetchPricedProducts, saveOrder } from "../../lib/orders";
import { createSslCommerzCheckout } from "../../lib/sslcommerz";
import { createStripeCheckout } from "../../lib/stripe";

/** `products` is returned when the cart is out of date, so the browser can correct it. */
export type PlaceOrderResult = { url: string } | { error: string; products?: PricedProduct[] };

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  // Server actions can be called directly, so proxy.ts does not protect this.
  const { userId } = await auth();
  if (!userId) return { error: "Please sign in to place an order." };

  let products: PricedProduct[] = [];
  try {
    const checkout = parseCheckout(input);
    products = await fetchPricedProducts(checkout.items.map((item) => item._id));
    const priced = priceOrder(checkout.items, products, checkout.currency);
    if (priced.total !== checkout.expectedTotal) {
      throw new CheckoutError("Some prices have changed. Please review the new total and try again.", true);
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") || (await headers()).get("origin");
    if (!baseUrl) throw new Error("Cannot determine the site URL");

    const orderNumber = await saveOrder(checkout, priced, userId);

    switch (checkout.method) {
      case "stripe":
        return { url: await createStripeCheckout({ orderNumber, email: checkout.customer.email, lines: priced.lines, baseUrl }) };
      case "sslcommerz":
        return {
          url: await createSslCommerzCheckout({
            orderNumber,
            total: priced.total,
            itemCount: priced.lines.reduce((sum, line) => sum + line.quantity, 0),
            customer: checkout.customer,
            baseUrl,
          }),
        };
      case "cod":
        return { url: `/checkout/success?order_id=${orderNumber}` };
    }
  } catch (error) {
    if (error instanceof CheckoutError) return { error: error.message, ...(error.cartChanged && { products }) };
    console.error("Checkout failed:", error);
    return { error: "We could not start your payment. You have not been charged. Please try again." };
  }
}
