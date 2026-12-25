import "server-only";
import { randomBytes } from "node:crypto";
import { createClient } from "next-sanity";
import { ORDER_NUMBER_PATTERN, paymentMatches, type CheckoutInput, type PaymentMethod, type PricedProduct } from "./checkout";

// Holds the write token, so this module must never reach the browser.
const db = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2026-05-27",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
});

export interface Order {
  _id: string;
  _type: string;
  orderNumber: string;
  totalPrice: number;
  currency: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: "unpaid" | "paid" | "review";
  transactionId?: string;
}

// The dataset is public, but Sanity hides documents whose ID contains a dot from
// anonymous queries. Orders hold personal data, so the "order." prefix is required.
const documentId = (orderNumber: string) => `order.${orderNumber}`;

export function fetchPricedProducts(ids: string[]) {
  return db.fetch<PricedProduct[]>(
    `*[_type == "product" && _id in $ids]{ _id, "name": coalesce(title, name), priceBDT, priceUSD }`,
    { ids },
  );
}

export async function saveOrder(
  input: CheckoutInput,
  priced: { lines: { _id: string; quantity: number; price: number }[]; total: number },
  userId: string,
) {
  const orderNumber = `ORD-${randomBytes(8).toString("hex").toUpperCase()}`;
  const { customer } = input;
  await db.create({
    _id: documentId(orderNumber),
    _type: "order",
    orderNumber,
    userId,
    customerName: `${customer.firstName} ${customer.lastName}`,
    email: customer.email,
    phone: customer.phone,
    address: `${customer.street}, ${customer.city}, ${customer.zip}`,
    items: priced.lines.map((line) => ({
      _key: line._id,
      product: { _type: "reference", _ref: line._id },
      quantity: line.quantity,
      price: line.price,
    })),
    totalPrice: priced.total,
    currency: input.currency,
    paymentMethod: input.method,
    paymentStatus: "unpaid",
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  return orderNumber;
}

export async function getOrder(orderNumber: unknown): Promise<Order | null> {
  if (typeof orderNumber !== "string" || !ORDER_NUMBER_PATTERN.test(orderNumber)) return null;
  const order = await db.getDocument<Order>(documentId(orderNumber));
  return order?._type === "order" ? (order as Order) : null;
}

/**
 * Records a payment that the caller has already verified with the gateway.
 * Safe to call repeatedly: webhooks, callbacks and the success page may all report the same payment.
 */
export async function recordPayment(
  orderNumber: unknown,
  payment: { amountMinor: number; currency: string; method: PaymentMethod; transactionId: string; needsReview?: boolean },
) {
  const order = await getOrder(orderNumber);
  if (!order) {
    console.error("Payment received for an unknown order", { orderNumber, transactionId: payment.transactionId });
    return;
  }
  if (order.paymentStatus === "paid") {
    if (order.transactionId !== payment.transactionId) {
      console.error("Order was paid twice", { orderNumber, transactionId: payment.transactionId });
    }
    return;
  }
  if (!paymentMatches(order, payment)) {
    console.error("Payment does not match its order", { orderNumber, transactionId: payment.transactionId });
    return;
  }
  await db
    .patch(order._id)
    .set({ paymentStatus: payment.needsReview ? "review" : "paid", transactionId: payment.transactionId, paidAt: new Date().toISOString() })
    .commit();
}
