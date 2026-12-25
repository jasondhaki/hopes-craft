import type { MetadataRoute } from "next";
import { client } from "../lib/sanity";
import { SITE_URL } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await client.fetch<{ slug: string; _updatedAt: string }[]>(
    `*[_type == "product" && defined(slug.current)]{ "slug": slug.current, _updatedAt }`,
  );
  return [
    ...["", "/shop", "/story", "/wholesale", "/contact", "/terms", "/privacy", "/refund"].map((path) => ({ url: SITE_URL + path })),
    ...products.map((product) => ({ url: `${SITE_URL}/shop/${encodeURIComponent(product.slug)}`, lastModified: product._updatedAt })),
  ];
}
