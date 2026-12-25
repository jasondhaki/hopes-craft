"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { placeOrder } from "../app/actions/checkout";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import { formatMoney, METHODS, SHIPPING, toMinorUnits, type PaymentMethod } from "../lib/checkout";

const METHOD_LABELS: Record<PaymentMethod, string> = {
  sslcommerz: "Card, bKash or net banking (SSLCommerz)",
  cod: "Cash on Delivery (COD)",
  stripe: "Credit / Debit Card (Stripe)",
};

const FIELDS = [
  { name: "firstName", label: "First Name", type: "text", autoComplete: "given-name", maxLength: 60 },
  { name: "lastName", label: "Last Name", type: "text", autoComplete: "family-name", maxLength: 60 },
  { name: "email", label: "Email Address", type: "email", autoComplete: "email", maxLength: 254, wide: true },
  { name: "phone", label: "Phone Number", type: "tel", autoComplete: "tel", maxLength: 20, wide: true },
  { name: "street", label: "Street Address", type: "text", autoComplete: "street-address", maxLength: 200, wide: true },
  { name: "city", label: "City", type: "text", autoComplete: "address-level2", maxLength: 80 },
  { name: "zip", label: "Postal / Zip Code", type: "text", autoComplete: "postal-code", maxLength: 20 },
];

export default function CheckoutForm({ notice }: { notice: string }) {
  const { cartItems, subtotalBDT, subtotalUSD, syncCart } = useCart();
  const { currency } = useCurrency();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(notice);
  const [chosenMethod, setChosenMethod] = useState<PaymentMethod | null>(null);

  // Switching currency also switches which methods exist, so an old choice may no longer apply.
  const method = chosenMethod && METHODS[currency].includes(chosenMethod) ? chosenMethod : null;

  const subtotal = currency === "USD" ? subtotalUSD : subtotalBDT;
  const shipping = SHIPPING[currency];
  const total = toMinorUnits(subtotal + shipping) / 100;

  const handlePlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    setIsProcessing(true);
    setError("");

    try {
      const result = await placeOrder({
        items: cartItems.map(({ _id, quantity }) => ({ _id, quantity })),
        customer,
        currency,
        method,
        expectedTotal: total, // Only compared with the server's own total, never charged
      });
      if ("url" in result) {
        window.location.assign(result.url); // The cart is emptied once the payment is confirmed
        return;
      }
      if (result.products) syncCart(result.products);
      setError(result.error);
    } catch {
      setError("A network error occurred. Please try again.");
    }
    setIsProcessing(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Empty Cart Check
  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
        <h1 className="font-serif text-3xl font-bold text-forest-slate mb-4">Checkout Unavailable</h1>
        {error && <p role="alert" className="font-sans text-red-600 mb-4">{error}</p>}
        <p className="font-sans text-gray-500 mb-8">Your cart is empty.</p>
        <Link href="/shop" className="bg-forest-slate text-white px-8 py-4 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-terracotta">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full bg-white text-black min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        
        <Link href="/cart" className="inline-flex items-center space-x-2 text-sm font-sans font-bold uppercase tracking-widest text-gray-400 hover:text-terracotta transition-colors mb-8">
          <ArrowLeft size={16} />
          <span>Back to Cart</span>
        </Link>

        <h1 className="font-serif text-4xl font-bold text-forest-slate mb-12">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
          
          {/* Left: Checkout Form */}
          <div className="lg:col-span-7">
            
            {error && (
              <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm font-sans rounded-sm">
                {error}
              </div>
            )}

            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-12">
              
              {/* 1. Shipping Details */}
              <section>
                <h2 className="font-sans text-lg font-bold text-forest-slate uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">Shipping Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {FIELDS.map(({ label, wide, ...input }) => (
                    <label key={input.name} className={`block font-sans text-sm text-forest-slate ${wide ? "sm:col-span-2" : ""}`}>
                      <span className="block mb-1">{label}</span>
                      <input {...input} required className="w-full border border-gray-300 p-3 rounded-sm focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta" />
                    </label>
                  ))}
                </div>
              </section>

              {/* 2. Payment Method */}
              <section>
                <h2 className="font-sans text-lg font-bold text-forest-slate uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">Payment Method</h2>
                <div className="space-y-4">
                  {METHODS[currency].map((option) => (
                    <label key={option} className={`flex items-center p-4 border rounded-sm cursor-pointer transition-colors ${method === option ? "border-terracotta bg-terracotta/5" : "border-gray-200 hover:border-gray-300"}`}>
                      <input type="radio" name="payment" value={option} required checked={method === option} onChange={() => setChosenMethod(option)} className="mr-4 accent-terracotta" />
                      <span className="font-sans font-medium text-forest-slate">{METHOD_LABELS[option]}</span>
                    </label>
                  ))}
                </div>
              </section>

            </form>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-gray-50 p-8 rounded-sm sticky top-32 border border-gray-100">
              <h2 className="font-serif text-2xl font-bold text-forest-slate mb-6">Order Summary</h2>
              
              {/* Item List */}
              <div className="max-h-64 overflow-y-auto pr-2 mb-6 space-y-4">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex items-center space-x-4">
                    <div className="relative w-16 h-16 bg-white border border-gray-200 rounded-sm overflow-hidden flex-shrink-0">
                      {item.imageUrl && (
                        <Image 
                          src={item.imageUrl} 
                          alt={item.title} 
                          fill 
                          sizes="64px"
                          className="object-cover" 
                        />
                      )}
                    </div>
                    <div className="flex flex-col flex-grow text-sm">
                      <span className="font-bold text-forest-slate line-clamp-1">{item.title}</span>
                      <span className="text-gray-500">Qty: {item.quantity}</span>
                    </div>
                    <div className="font-bold text-forest-slate text-sm">
                      {formatMoney((currency === "USD" ? item.priceUSD : item.priceBDT) * item.quantity, currency)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-gray-200 pt-6 space-y-4">
                <div className="flex justify-between font-sans text-forest-slate/80">
                  <span>Subtotal</span>
                  <span>{formatMoney(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between font-sans text-forest-slate/80">
                  <span>Shipping</span>
                  <span>{formatMoney(shipping, currency)}</span>
                </div>
                
                <div className="flex justify-between font-serif font-bold text-2xl text-forest-slate border-t border-gray-200 pt-6">
                  <span>Total</span>
                  <span>{formatMoney(total, currency)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button 
                type="submit"
                form="checkout-form"
                disabled={isProcessing}
                className="w-full mt-8 bg-forest-slate text-white py-4 text-xs font-bold uppercase tracking-widest shadow-lg hover:bg-terracotta transition-colors flex items-center justify-center space-x-2 rounded-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <><Loader2 size={16} className="animate-spin" /><span>Processing...</span></>
                ) : (
                  <span>Place Order</span>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}