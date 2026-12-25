"use client";

import { useEffect } from "react";
import { useCart } from "../context/CartContext";

/** Empties the cart once an order is confirmed. */
export default function ClearCart() {
  const { clearCart } = useCart();
  useEffect(clearCart, [clearCart]);
  return null;
}
