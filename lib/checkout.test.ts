import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCheckout, paymentMatches, priceOrder } from "./checkout.ts";

const customer = { firstName: "A", lastName: "B", email: "a@example.com", phone: "017", street: "1 Rd", city: "Dhaka", zip: "1212" };
const valid = { items: [{ _id: "p1", quantity: 2 }], customer, currency: "BDT", method: "cod", expectedTotal: 1 };
const products = [{ _id: "p1", name: "Tote", priceBDT: 800, priceUSD: 6.1 }];

test("prices come from the catalogue and include shipping", () => {
  const tampered = parseCheckout({ ...valid, items: [{ _id: "p1", quantity: 2, priceBDT: 1 }] });
  assert.equal(priceOrder(tampered.items, products, "BDT").total, 1720);
  assert.equal(priceOrder([{ _id: "p1", quantity: 3 }], products, "USD").total, 43.3);
});

test("unknown or unpriced products are refused", () => {
  assert.throws(() => priceOrder([{ _id: "nope", quantity: 1 }], products, "BDT"));
  assert.throws(() => priceOrder([{ _id: "p1", quantity: 1 }], [{ ...products[0], priceBDT: null }], "BDT"));
});

test("payment methods are tied to a currency", () => {
  for (const [currency, method] of [["USD", "cod"], ["USD", "sslcommerz"], ["BDT", "stripe"], ["USD", "paypal"], ["EUR", "stripe"]]) {
    assert.throws(() => parseCheckout({ ...valid, currency, method }), `${currency}/${method}`);
  }
});

test("bad quantities, ids and customers are refused", () => {
  for (const quantity of [0, -1, 1.5, 101, "2", NaN]) assert.throws(() => parseCheckout({ ...valid, items: [{ _id: "p1", quantity }] }));
  assert.throws(() => parseCheckout({ ...valid, items: [{ _id: "drafts.p1", quantity: 1 }] }));
  assert.throws(() => parseCheckout({ ...valid, items: [valid.items[0], valid.items[0]] }));
  assert.throws(() => parseCheckout({ ...valid, customer: { ...customer, email: "nope" } }));
  assert.throws(() => parseCheckout(null));
});

test("a payment must match amount, currency and method", () => {
  const order = { totalPrice: 1720, currency: "BDT", paymentMethod: "sslcommerz" };
  const payment = { amountMinor: 172000, currency: "BDT", method: "sslcommerz" as const };
  assert.ok(paymentMatches(order, payment));
  assert.ok(!paymentMatches(order, { ...payment, amountMinor: 1000 }));
  assert.ok(!paymentMatches(order, { ...payment, amountMinor: NaN }));
  assert.ok(!paymentMatches(order, { ...payment, currency: "USD" }));
  assert.ok(!paymentMatches(order, { ...payment, method: "stripe" }));
  assert.ok(!paymentMatches({}, payment));
});
