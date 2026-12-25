"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import type { Product } from "../lib/sanity";

export default function AddToCartButton({ product, label, className = "" }: { product: Product; label: string; className?: string }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  if (!product.priceBDT || !product.priceUSD) {
    return (
      <button disabled className={`w-full bg-gray-400 text-white text-xs font-bold uppercase tracking-widest cursor-not-allowed ${className}`}>
        Unavailable
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        addToCart(product);
        setAdded((count) => count + 1);
      }}
      className={`w-full bg-forest-slate text-white text-xs font-bold uppercase tracking-widest shadow-lg hover:bg-terracotta transition-colors flex items-center justify-center space-x-2 ${className}`}
    >
      {added ? <Check size={18} /> : <ShoppingBag size={18} />}
      <span aria-live="polite">{added ? "Added to cart" : label}</span>
    </button>
  );
}
