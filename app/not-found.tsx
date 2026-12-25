import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center bg-white">
      <h1 className="font-serif text-4xl font-bold text-forest-slate mb-4">Page not found</h1>
      <p className="font-sans text-gray-600 mb-8">This page may have moved, or the product may no longer be available.</p>
      <Link href="/shop" className="bg-forest-slate text-white px-8 py-4 rounded-sm font-sans font-bold uppercase tracking-widest text-xs hover:bg-terracotta transition-colors">
        Explore the Collection
      </Link>
    </div>
  );
}
