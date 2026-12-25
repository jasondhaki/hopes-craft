import { createClient } from "next-sanity";

// Read-only client for public content. Orders are handled in lib/orders.ts.
export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2026-05-27", // Matched exactly to your sanity/env.ts
  useCdn: true,
});

export interface Product {
  _id: string;
  title?: string | null;
  name?: string | null;
  slug: string;
  imageUrl?: string | null;
  priceBDT?: number | null;
  priceUSD?: number | null;
  category?: string | null;
}

export interface Category {
  _id: string;
  title: string;
  imageUrl?: string | null;
}

// Originals are multi-megabyte PNGs, so Sanity shrinks them before next/image fetches them
export const IMAGE_URL = `image.asset->url + "?w=1200&fm=webp&q=80"`;

export const PRODUCT_FIELDS = `_id, title, name, "slug": slug.current, "imageUrl": ${IMAGE_URL}, priceBDT, priceUSD, "category": category->title`;
