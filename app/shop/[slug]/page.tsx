import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { client, PRODUCT_FIELDS, type Product } from "../../../lib/sanity";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductActions from "../../../components/ProductActions";

// cache() lets the metadata and the page share one request
const getProduct = cache((slug: string) =>
  client.fetch<(Product & { weight?: number; description?: string }) | null>(
    `*[_type == "product" && slug.current == $slug][0] { ${PRODUCT_FIELDS}, weight, description }`,
    { slug },
  ),
);

const FALLBACK_DESCRIPTION =
  "Woven with heritage, this authentic jute product represents hours of dedicated craftsmanship. Perfectly blending sustainable utility with modern aesthetic appeal for your home.";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.title || product.name || "Product",
    description: (product.description || FALLBACK_DESCRIPTION).slice(0, 160),
    openGraph: product.imageUrl ? { images: [product.imageUrl] } : undefined,
  };
}

export default async function ProductDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  // 1. Unwrap the params Promise
  const { slug } = await params;

  // 2. Fetch data
  const product = await getProduct(slug);

  // 3. Handle missing product
  if (!product) {
    notFound();
  }

  const displayTitle = product.title || product.name || "Unnamed Product";

  return (
    <div className="flex flex-col w-full bg-white text-black min-h-screen pt-10 pb-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        
        <Link 
          href="/shop" 
          className="inline-flex items-center space-x-2 text-sm font-sans font-bold uppercase tracking-widest text-gray-400 hover:text-terracotta transition-colors mb-12"
        >
          <ArrowLeft size={16} />
          <span>Back to Shop</span>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
          <div className="relative w-full aspect-square bg-gray-50 rounded-sm overflow-hidden">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={displayTitle}
                fill
                preload
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 font-sans text-sm">
                No Image Available
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            {product.category && (
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta mb-4 block">
                {product.category}
              </span>
            )}
            
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-forest-slate mb-6">
              {displayTitle}
            </h1>

            <p className="font-sans text-lg text-gray-600 mb-8 leading-relaxed whitespace-pre-line">
              {product.description || FALLBACK_DESCRIPTION}
            </p>

            {product.weight && (
              <p className="font-sans text-sm text-gray-500 mb-8 font-medium">
                Shipping Weight: {product.weight} kg
              </p>
            )}

            <ProductActions product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}