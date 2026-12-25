"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react"; 
import { useState } from "react";
import { subscribeToNewsletter } from "../app/actions/subscribe";
import Honeypot from "./Honeypot";

export default function Footer() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [email, setEmail] = useState("");

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus("idle");

    const formData = new FormData(e.currentTarget);

    const result = await subscribeToNewsletter(formData).catch(() => ({ success: false }));

    if (result.success) {
      setStatus("success");
      setEmail("");
    } else {
      setStatus("error");
    }

    setIsSubmitting(false);
  };

  return (
    <footer className="relative text-jute-base pt-20 pb-10 overflow-hidden">
      
      {/* Background Image & Premium Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/footer-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-60"
        />
        {/* Heavy forest-slate overlay to ensure text remains perfectly readable */}
        <div className="absolute inset-0 bg-forest-slate/80 backdrop-blur-[1px]"></div>
      </div>

      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Column 1: Brand & Social */}
          <div className="flex flex-col space-y-6">
            <Link href="/" className="font-serif text-3xl font-bold text-white tracking-tight">
              Hope&apos;s<span className="text-[#E2725B] italic font-light ml-1">Craft</span>
            </Link>
            <p className="font-sans text-sm text-gray-300 leading-relaxed pr-4">
              Empowering artisans and sharing the heritage of sustainable jute commerce with the world.
            </p>
          </div>

          {/* Column 2: Explore Links */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-sans font-bold text-white uppercase tracking-widest text-xs mb-2">Explore</h4>
            <Link href="/" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">Home</Link>
            <Link href="/shop" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">The Shop</Link>
            <Link href="/story" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">Our Story</Link>
            <Link href="/wholesale" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">B2B Wholesale</Link>
            <Link href="/contact" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">Contact Us</Link>
          </div>

          {/* Column 3: Legal Links */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-sans font-bold text-white uppercase tracking-widest text-xs mb-2">Legal</h4>
            <Link href="/terms" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">Terms & Conditions</Link>
            <Link href="/privacy" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">Privacy Policy</Link>
            <Link href="/refund" className="font-sans text-sm text-gray-300 hover:text-terracotta transition-colors">Refund & Return Policy</Link>
          </div>

          {/* Column 4: Newsletter */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-sans font-bold text-white uppercase tracking-widest text-xs mb-2">Join Our Journey</h4>
            <p className="font-sans text-sm text-gray-200 mb-2">
              Subscribe for updates on new artisan collections and exclusive B2B offers.
            </p>
            
            {status === "success" ? (
              <div className="p-4 border border-terracotta/30 bg-terracotta/10 rounded-sm text-center">
                <p className="font-sans text-white text-xs font-bold tracking-widest uppercase">Thank you for subscribing!</p>
              </div>
            ) : (
              <form 
                className="flex flex-col space-y-3" 
                onSubmit={handleSubscribe}
              >
                <Honeypot />
                <input
                  type="email"
                  name="email"
                  aria-label="Email address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-forest-slate/50 border border-gray-500 p-3 rounded-sm text-sm text-white focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta transition-colors placeholder:text-gray-400"
                />
                
                {status === "error" && (
                  <p className="text-red-400 text-xs font-sans">Something went wrong. Please try again.</p>
                )}

                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-terracotta text-white py-3 px-4 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-forest-slate transition-colors rounded-sm flex items-center justify-center space-x-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span>{isSubmitting ? "Subscribing..." : "Subscribe"}</span>
                  {!isSubmitting && <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />}
                </button>
              </form>
            )}
          </div>
          
        </div>

        {/* Bottom Bar: Copyright & Payments */}
        <div className="border-t border-gray-600/50 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="font-sans text-xs text-white">
            © {new Date().getFullYear()} Hope&apos;s Craft. All rights reserved.
          </p>
          <div className="flex items-center space-x-4 text-xs font-sans text-white uppercase tracking-widest">
            <span className="hover:text-gray-400 transition-colors cursor-default">Stripe</span>
            <span>•</span>
            <span className="hover:text-gray-400 transition-colors cursor-default">SSLCommerz</span>
            <span>•</span>
            <span className="hover:text-gray-400 transition-colors cursor-default">bKash</span>
          </div>
        </div>
      </div>
    </footer>
  );
}