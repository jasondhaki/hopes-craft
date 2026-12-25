import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wholesale",
  description: "Wholesale and white-label handcrafted jute goods from Bangladesh. Request a quote.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
