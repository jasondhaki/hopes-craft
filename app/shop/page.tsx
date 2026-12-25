import type { Metadata } from "next";
import Image from "next/image";
import { client, PRODUCT_FIELDS, type Product } from "../../lib/sanity";
import ShopFilter from "../../components/ShopFilter";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse sustainably crafted, 100% biodegradable jute goods made by artisans in Bangladesh.",
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const [{ category }, products, categories] = await Promise.all([
    searchParams,
    client.fetch<Product[]>(`*[_type == "product" && defined(slug.current)] | order(_createdAt desc) { ${PRODUCT_FIELDS} }`),
    client.fetch<string[]>(`*[_type == "category" && defined(title)] | order(title asc).title`),
  ]);
  const selected = categories.find((title) => title === category) ?? "All";

  return (
    <div className="flex flex-col w-full bg-white text-black min-h-screen">
      
      {/* Header with Background Image & Glassmorphism */}
      <section className="relative pt-32 pb-24 px-6 text-center overflow-hidden">
        {/* Background Image & Light Glass Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/bg.jpg"
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover opacity-80"
          />    
          <div className="absolute inset-0 bg-[#f5e8ce]/30 backdrop-blur-[2px]"></div>
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 tracking-tighter text-forest-slate drop-shadow-sm">
            The <span className="text-[#E2725B] italic font-light">Collection</span>
          </h1>
          <p className="font-sans text-lg md:text-xl text-forest-slate/90 max-w-2xl mx-auto font-medium drop-shadow-sm">
            Browse our sustainably crafted, 100% biodegradable jute goods. Every piece supports rural artisans in Bangladesh.
          </p>
        </div>
      </section>

      {/* Product Grid & Filter System */}
      <section className="py-16 px-6 max-w-7xl mx-auto w-full">
        {products.length > 0 ? (
          // The key resets the filter when a link changes ?category=
          <ShopFilter key={selected} initialCategory={selected} products={products} categories={categories} />
        ) : (
          <div className="text-center py-20">
            <h2 className="font-serif text-2xl text-gray-400 mb-4">No products found.</h2>
            <p className="font-sans text-gray-500">
              New pieces are on their way. Please check back soon.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}