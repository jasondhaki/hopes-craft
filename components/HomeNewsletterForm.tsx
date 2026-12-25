"use client";

import { useState } from "react";
import { subscribeToNewsletter } from "../app/actions/subscribe";
import Honeypot from "./Honeypot";

export default function HomeNewsletterForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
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

  if (status === "success") {
    return (
      <div className="w-full max-w-lg mx-auto mb-10 p-4 bg-white/10 border border-white/20 rounded-sm text-center">
        <p className="font-sans text-white font-bold tracking-widest uppercase text-sm">Thank you for subscribing!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center justify-center w-full max-w-lg mx-auto gap-3 mb-10">
      <Honeypot />
      <input 
        type="email" 
        name="email"
        aria-label="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email address..." 
        className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-sm font-sans text-sm focus:outline-none focus:ring-1 focus:ring-terracotta text-white placeholder-gray-400" 
        required 
      />
      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full sm:w-auto bg-terracotta text-white px-8 py-4 rounded-sm font-sans font-bold uppercase tracking-widest text-xs hover:bg-white hover:text-forest-slate transition-colors whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Subscribing..." : "Subscribe"}
      </button>
      {status === "error" && <p role="alert" className="text-red-200 text-sm font-sans">Something went wrong. Please try again.</p>}
    </form>
  );
}