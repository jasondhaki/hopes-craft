"use server";

import { client, PRODUCT_FIELDS, type Product } from "../../lib/sanity";

export async function searchProducts(searchQuery: string): Promise<Product[]> {
  const term = typeof searchQuery === "string" ? searchQuery.replace(/\*/g, "").trim().slice(0, 80) : "";
  if (term.length < 2) return [];

  try {
    return await client.fetch<Product[]>(
      `*[_type == "product" && (title match $searchTerm || name match $searchTerm)] | order(_createdAt desc)[0...5] { ${PRODUCT_FIELDS} }`,
      { searchTerm: `*${term}*` },
    );
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
}
