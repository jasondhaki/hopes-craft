"use client";

export default function ErrorPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center bg-white">
      <h1 className="font-serif text-4xl font-bold text-forest-slate mb-4">Something went wrong</h1>
      <p className="font-sans text-gray-600 mb-8">Your cart is safe. Please try again in a moment.</p>
      <button
        onClick={() => window.location.reload()}
        className="bg-forest-slate text-white px-8 py-4 rounded-sm font-sans font-bold uppercase tracking-widest text-xs hover:bg-terracotta transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
