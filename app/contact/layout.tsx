import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about our jute products, shipping or artisans? Contact the Hope's Craft team in Dhaka.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
