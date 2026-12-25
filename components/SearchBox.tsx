"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { searchProducts } from "../app/actions/search";
import { useCurrency } from "../context/CurrencyContext";
import { formatMoney } from "../lib/checkout";
import type { Product } from "../lib/sanity";

export default function SearchBox({ className, inputClassName, onNavigate }: { className: string; inputClassName: string; onNavigate?: () => void }) {
  const { currency } = useCurrency();
  const [term, setTerm] = useState("");
  // Results remember their term, so a slow answer to an old search is never shown for a new one.
  const [found, setFound] = useState<{ term: string; products: Product[] }>({ term: "", products: [] });
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const query = term.trim();
  const isSearching = found.term !== query;

  useEffect(() => {
    if (query.length < 2) return;
    let current = true;
    const timer = setTimeout(async () => {
      const products = await searchProducts(query).catch(() => []);
      if (current) setFound({ term: query, products });
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const close = () => {
    setOpen(false);
    setTerm("");
    onNavigate?.();
  };

  return (
    <div className={`relative group ${className}`} ref={boxRef} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-terracotta transition-colors" />
      <input
        type="search"
        aria-label="Search products"
        value={term}
        maxLength={80}
        onChange={(e) => {
          setTerm(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search products..."
        className={`pl-11 pr-4 bg-gray-100 border border-transparent rounded-full text-sm font-sans focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta focus:bg-white placeholder:text-gray-500 ${inputClassName}`}
      />

      {open && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-sm shadow-2xl border border-gray-100 overflow-hidden z-50">
          {isSearching ? (
            <div className="flex items-center justify-center py-8 text-forest-slate" role="status" aria-label="Searching">
              <Loader2 size={24} className="animate-spin" />
            </div>
          ) : found.products.length > 0 ? (
            <div className="flex flex-col max-h-[60vh] overflow-y-auto">
              {found.products.map((product) => (
                <Link
                  href={`/shop/${product.slug}`}
                  key={product._id}
                  onClick={close}
                  className="flex items-center space-x-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50"
                >
                  <div className="relative w-12 h-12 bg-jute-base rounded-sm overflow-hidden flex-shrink-0">
                    {product.imageUrl && <Image src={product.imageUrl} alt="" fill sizes="48px" className="object-cover" />}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-sans font-bold text-sm text-forest-slate truncate">{product.title || product.name}</span>
                    <span className="font-sans text-xs text-terracotta mt-0.5">
                      {formatMoney(currency === "USD" ? product.priceUSD : product.priceBDT, currency)}
                    </span>
                  </div>
                </Link>
              ))}
              <Link
                href="/shop"
                onClick={close}
                className="block w-full text-center py-3 bg-gray-50 font-sans text-xs font-bold uppercase tracking-widest text-forest-slate hover:text-terracotta transition-colors"
              >
                View All Products
              </Link>
            </div>
          ) : (
            <p className="py-8 px-4 text-center font-sans text-sm text-gray-500">No products found for &ldquo;{query}&rdquo;</p>
          )}
        </div>
      )}
    </div>
  );
}
