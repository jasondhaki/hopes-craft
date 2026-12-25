// Pure checkout rules, shared by the browser (display) and the server (enforcement).
// Prices sent by the browser are never trusted: see priceOrder().

export type Currency = "BDT" | "USD";
export type PaymentMethod = "sslcommerz" | "cod" | "stripe";

export const SHIPPING: Record<Currency, number> = { BDT: 120, USD: 25 };
export const METHODS: Record<Currency, PaymentMethod[]> = {
  BDT: ["sslcommerz", "cod"],
  USD: ["stripe"],
};

export const MAX_QUANTITY = 100;
const MAX_LINES = 50;
// SSLCommerz only accepts transactions between 10 and 500,000 taka.
const MAX_TOTAL: Record<Currency, number> = { BDT: 500_000, USD: 10_000 };

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ORDER_NUMBER_PATTERN = /^ORD-[0-9A-F]{16}$/;

export interface PricedProduct {
  _id: string;
  name: string | null;
  priceBDT: number | null;
  priceUSD: number | null;
}

export interface CheckoutInput {
  items: { _id: string; quantity: number }[];
  customer: { firstName: string; lastName: string; email: string; phone: string; street: string; city: string; zip: string };
  currency: Currency;
  method: PaymentMethod;
  expectedTotal: number;
}

export function formatMoney(amount: number | null | undefined, currency: Currency) {
  const value = amount ?? 0;
  return currency === "USD" ? `$${value.toFixed(2)}` : `৳${value.toLocaleString("en-US")}`;
}

export const toMinorUnits = (amount: number) => Math.round(amount * 100);

const CUSTOMER_LIMITS: Record<keyof CheckoutInput["customer"], number> = {
  firstName: 60, lastName: 60, email: 254, phone: 20, street: 200, city: 80, zip: 20,
};

/** Validates untrusted input. Throws CheckoutError with a message that is safe to show. */
export function parseCheckout(input: unknown): CheckoutInput {
  const raw = (input ?? {}) as Record<string, unknown>;

  const currency = raw.currency;
  if (currency !== "BDT" && currency !== "USD") throw new CheckoutError("Unsupported currency.");
  const method = raw.method as PaymentMethod;
  if (!METHODS[currency].includes(method)) throw new CheckoutError("Please choose a payment method.");

  const rawCustomer = (raw.customer ?? {}) as Record<string, unknown>;
  const customer = {} as CheckoutInput["customer"];
  for (const key of Object.keys(CUSTOMER_LIMITS) as (keyof typeof CUSTOMER_LIMITS)[]) {
    const value = typeof rawCustomer[key] === "string" ? (rawCustomer[key] as string).trim() : "";
    if (!value || value.length > CUSTOMER_LIMITS[key]) throw new CheckoutError("Please check your shipping details.");
    customer[key] = value;
  }
  if (!EMAIL_PATTERN.test(customer.email)) throw new CheckoutError("Please enter a valid email address.");

  if (!Array.isArray(raw.items) || raw.items.length === 0 || raw.items.length > MAX_LINES) {
    throw new CheckoutError("Your cart is empty or too large.");
  }
  const items = raw.items.map((item) => {
    const { _id, quantity } = (item ?? {}) as Record<string, unknown>;
    // A dot in a Sanity ID means a draft or a private document, never a shop product.
    if (typeof _id !== "string" || !/^[\w-]{1,128}$/.test(_id)) throw new CheckoutError("Your cart contains an invalid item.");
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > MAX_QUANTITY) {
      throw new CheckoutError(`Quantities must be between 1 and ${MAX_QUANTITY}. For more, please use the wholesale form.`);
    }
    return { _id, quantity: quantity as number };
  });
  if (new Set(items.map((item) => item._id)).size !== items.length) throw new CheckoutError("Your cart contains duplicate items.");

  return { items, customer, currency, method, expectedTotal: Number(raw.expectedTotal) };
}

/** Prices the order from the catalogue, never from the browser. */
export function priceOrder(items: CheckoutInput["items"], products: PricedProduct[], currency: Currency) {
  const catalogue = new Map(products.map((product) => [product._id, product]));
  const lines = items.map(({ _id, quantity }) => {
    const product = catalogue.get(_id);
    const price = currency === "USD" ? product?.priceUSD : product?.priceBDT;
    if (!product || typeof price !== "number" || !(price > 0)) {
      throw new CheckoutError("An item in your cart is no longer available. We have updated your cart.", true);
    }
    return { _id, name: product.name || "Hope's Craft item", quantity, price };
  });
  const minor = lines.reduce((sum, line) => sum + toMinorUnits(line.price) * line.quantity, toMinorUnits(SHIPPING[currency]));
  const total = minor / 100;
  if (total > MAX_TOTAL[currency]) throw new CheckoutError("This order is too large for online checkout. Please use the wholesale form.");
  return { lines, total };
}

/** True only if a verified payment covers exactly this order. Missing values fail. */
export function paymentMatches(
  order: { totalPrice?: number; currency?: string; paymentMethod?: string },
  payment: { amountMinor: number; currency: string; method: PaymentMethod },
) {
  return (
    typeof order.totalPrice === "number" &&
    Number.isFinite(payment.amountMinor) &&
    toMinorUnits(order.totalPrice) === payment.amountMinor &&
    order.currency === payment.currency &&
    order.paymentMethod === payment.method
  );
}

export class CheckoutError extends Error {
  cartChanged: boolean;
  constructor(message: string, cartChanged = false) {
    super(message);
    this.cartChanged = cartChanged;
  }
}
