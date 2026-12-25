"use client";

import { useCurrency } from "../context/CurrencyContext";
import AddToCartButton from "./AddToCartButton";
import { formatMoney } from "../lib/checkout";
import type { Product } from "../lib/sanity";
import { Mail } from "lucide-react";
import Link from "next/link";

export default function ProductActions({ product }: { product: Product }) {
  const { currency } = useCurrency();

  const displayPrice = formatMoney(currency === "USD" ? product.priceUSD : product.priceBDT, currency);

  return (
    <div className="flex flex-col space-y-6">
      <div className="text-3xl font-sans font-medium text-forest-slate">
        {displayPrice}
      </div>

      <div className="flex flex-col space-y-3">
        <AddToCartButton product={product} label="Add to Cart" className="py-4 rounded-sm" />

        <Link 
          href="/wholesale"
          className="w-full bg-transparent border-2 border-forest-slate text-forest-slate py-4 text-xs font-bold uppercase tracking-widest hover:bg-forest-slate hover:text-white transition-colors flex items-center justify-center space-x-2 rounded-sm"
        >
          <Mail size={18} />
          <span>Request Bulk Quote</span>
        </Link>
      </div>

      <div className="pt-6 border-t border-gray-100 flex flex-col space-y-2 font-sans text-sm text-gray-500">
        <p>✓ 100% Biodegradable & Sustainable</p>
        <p>✓ Handcrafted by Artisans in Bangladesh</p>
        <p>✓ Global Shipping Available</p>
      </div>
    </div>
  );
}