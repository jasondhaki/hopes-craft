"use client";

import { createContext, useCallback, useContext, ReactNode } from "react";
import { MAX_QUANTITY, type PricedProduct } from "../lib/checkout";
import type { Product } from "../lib/sanity";
import { useStoredState } from "../lib/useStoredState";

export interface CartItem {
  _id: string;
  title: string;
  priceBDT: number;
  priceUSD: number;
  imageUrl: string | null;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  /** Applies current catalogue prices and drops products that can no longer be bought. */
  syncCart: (products: PricedProduct[]) => void;
  clearCart: () => void;
  totalItems: number;
  subtotalBDT: number;
  subtotalUSD: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, quantity));

function parseCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is CartItem =>
      typeof item?._id === "string" &&
      typeof item.title === "string" &&
      typeof item.priceBDT === "number" &&
      typeof item.priceUSD === "number" &&
      (item.imageUrl === null || (typeof item.imageUrl === "string" && item.imageUrl.startsWith("https://cdn.sanity.io/"))) &&
      Number.isInteger(item.quantity) &&
      item.quantity === clamp(item.quantity),
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useStoredState("hopes-craft-cart", parseCart);

  const addToCart = (product: Product) =>
    setCartItems((prev) =>
      prev.some((item) => item._id === product._id)
        ? prev.map((item) => (item._id === product._id ? { ...item, quantity: clamp(item.quantity + 1) } : item))
        : [
            ...prev,
            {
              _id: product._id,
              title: product.title || product.name || "Unnamed Product",
              priceBDT: product.priceBDT ?? 0,
              priceUSD: product.priceUSD ?? 0,
              imageUrl: product.imageUrl ?? null,
              quantity: 1,
            },
          ],
    );

  const removeFromCart = (productId: string) => setCartItems((prev) => prev.filter((item) => item._id !== productId));

  const updateQuantity = (productId: string, delta: number) =>
    setCartItems((prev) =>
      prev.map((item) => (item._id === productId ? { ...item, quantity: clamp(item.quantity + delta) } : item)),
    );

  const syncCart = (products: PricedProduct[]) =>
    setCartItems((prev) =>
      prev.flatMap((item) => {
        const current = products.find((product) => product._id === item._id);
        return current?.priceBDT && current.priceUSD
          ? [{ ...item, priceBDT: current.priceBDT, priceUSD: current.priceUSD }]
          : [];
      }),
    );

  const clearCart = useCallback(() => setCartItems(() => []), [setCartItems]);

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotalBDT = cartItems.reduce((total, item) => total + item.priceBDT * item.quantity, 0);
  const subtotalUSD = cartItems.reduce((total, item) => total + item.priceUSD * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, syncCart, clearCart, totalItems, subtotalBDT, subtotalUSD }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
