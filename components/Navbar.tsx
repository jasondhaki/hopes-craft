"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag, Menu, X, User, Shield } from "lucide-react";
import { Show, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import SearchBox from "./SearchBox";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

export default function Navbar() {
  const { currency, toggleCurrency } = useCurrency();
  const { totalItems } = useCart();
  
  const { user } = useUser();
  // Only decides whether to show the link. Sanity Studio does its own access control.
  const isAdmin = !!process.env.NEXT_PUBLIC_ADMIN_EMAIL && user?.primaryEmailAddress?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL;
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col shadow-sm">
      <div className="bg-black text-white text-xs py-2 px-4 text-center font-sans tracking-wide font-medium">
        Global Shipping Available | 100% Biodegradable Jute
      </div>

      <nav className="bg-white border-b border-gray-200 relative">
        <div className="container mx-auto px-4 lg:px-6 py-4 flex justify-between items-center">
          
          <button 
            className="lg:hidden p-2 -ml-2 text-black hover:text-terracotta transition-colors"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-full border-2 border-black flex items-center justify-center text-black font-serif text-lg leading-none transition-transform group-hover:scale-105">
              HC
            </div>
            <span className="font-serif text-2xl font-bold text-black tracking-tight hidden sm:block">
              Hope&apos;s<span className="text-[#E2725B] italic font-light ml-1">Craft</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center space-x-8 font-sans">
            <Link href="/" className="text-sm font-semibold text-black hover:text-terracotta transition-colors">Home</Link>
            <Link href="/shop" className="text-sm font-semibold text-black hover:text-terracotta transition-colors">Shop</Link>
            <Link href="/story" className="text-sm font-semibold text-black hover:text-terracotta transition-colors">Our Story</Link>
            <Link href="/wholesale" className="text-sm font-semibold text-black hover:text-terracotta transition-colors">Wholesale</Link>
            <Link href="/contact" className="text-sm font-semibold text-black hover:text-terracotta transition-colors">Contact Us</Link>
          </div>

          <div className="flex items-center space-x-4 lg:space-x-6">
            
            <SearchBox className="hidden md:block" inputClassName="py-2 w-48 lg:w-64" />

            <button 
              onClick={toggleCurrency}
              className="hidden sm:flex items-center space-x-1 text-sm font-bold text-black hover:text-terracotta transition-colors"
              title="Switch Currency"
            >
              <span className="text-lg leading-none font-serif font-medium">{currency === "USD" ? "$" : "৳"}</span>
              <span>{currency}</span>
            </button>

            {/* Desktop Clerk User Authentication with Admin Panel */}
            <div className="hidden sm:flex items-center justify-center">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="p-1 text-black hover:text-terracotta transition-colors" title="Sign In">
                    <User size={22} strokeWidth={1.5} />
                  </button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-8 h-8 border-2 border-transparent hover:border-terracotta transition-colors"
                    }
                  }}
                >
                  <UserButton.MenuItems>
                    {isAdmin && (
                      <UserButton.Link
                        label="Admin Dashboard"
                        labelIcon={<Shield size={16} className="text-terracotta" />}
                        href="/studio"
                      />
                    )}
                    <UserButton.Action label="manageAccount" />
                    <UserButton.Action label="signOut" />
                  </UserButton.MenuItems>
                </UserButton>
              </Show>
            </div>
            
            <Link href="/cart" aria-label={`Cart, ${totalItems} items`} onClick={() => setIsMobileMenuOpen(false)} className="relative p-1 text-black hover:text-terracotta transition-colors">
              <ShoppingBag size={22} strokeWidth={1.5} />
              <span className="absolute -top-1 -right-1 bg-terracotta text-white text-[10px] font-bold rounded-full h-[18px] w-[18px] flex items-center justify-center border-2 border-white">
                {totalItems}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 px-4 py-6 flex flex-col space-y-5 font-sans shadow-lg absolute w-full z-50">
            
            <SearchBox className="w-full mb-2" inputClassName="w-full py-3" onNavigate={() => setIsMobileMenuOpen(false)} />

            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="text-base font-semibold text-black">Home</Link>
            <Link href="/shop" onClick={() => setIsMobileMenuOpen(false)} className="text-base font-semibold text-black">Shop</Link>
            <Link href="/story" onClick={() => setIsMobileMenuOpen(false)} className="text-base font-semibold text-black">Our Story</Link>
            <Link href="/wholesale" onClick={() => setIsMobileMenuOpen(false)} className="text-base font-semibold text-black">Wholesale</Link>
            <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-base font-semibold text-black">Contact Us</Link>
            
            <div className="h-px bg-gray-200 w-full my-2"></div>
            
            <div className="flex items-center justify-between pt-2">
              <button onClick={toggleCurrency} className="flex items-center space-x-2 text-base font-bold text-black">
                <span className="text-xl leading-none font-serif font-medium">{currency === "USD" ? "$" : "৳"}</span>
                <span>{currency}</span>
              </button>

              {/* Mobile Clerk User Authentication with Admin Panel */}
              <div className="flex items-center">
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button className="flex items-center space-x-2 text-black font-semibold hover:text-terracotta transition-colors">
                      <User size={20} strokeWidth={1.5} />
                      <span>Sign In</span>
                    </button>
                  </SignInButton>
                </Show>
                <Show when="signed-in">
                  <div className="flex items-center space-x-3 text-black font-semibold">
                    <span>Profile</span>
                    <UserButton>
                      <UserButton.MenuItems>
                        {isAdmin && (
                          <UserButton.Link
                            label="Admin Dashboard"
                            labelIcon={<Shield size={16} className="text-terracotta" />}
                            href="/studio"
                          />
                        )}
                        <UserButton.Action label="manageAccount" />
                        <UserButton.Action label="signOut" />
                      </UserButton.MenuItems>
                    </UserButton>
                  </div>
                </Show>
              </div>
              
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}