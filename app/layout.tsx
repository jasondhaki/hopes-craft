import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CurrencyProvider } from "../context/CurrencyContext"; 
import { CartProvider } from "../context/CartContext"; 
import { ClerkProvider } from "@clerk/nextjs";
import HideOnStudio from "../components/HideOnStudio";
import { SITE_URL } from "../lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Hope's Craft | Handcrafted Jute from Bangladesh", template: "%s | Hope's Craft" },
  description: "Sustainable, biodegradable jute goods handcrafted by artisans in Bangladesh. Retail and wholesale.",
  openGraph: { siteName: "Hope's Craft", type: "website", images: ["/images/bg.jpg"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${inter.variable} ${playfair.variable}`} data-theme="hopetheme" data-scroll-behavior="smooth">
        <body className="font-sans bg-jute-base text-forest-slate min-h-screen flex flex-col">
          <CurrencyProvider>
            <CartProvider>
              <HideOnStudio><Navbar /></HideOnStudio>
              <main className="flex-grow">
                {children}
              </main>
              <HideOnStudio><Footer /></HideOnStudio>
            </CartProvider>
          </CurrencyProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}