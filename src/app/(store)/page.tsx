import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listProducts, getFilterOptions } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  let featuredProducts: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  let newArrivals: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  let categories: string[] = [];

  try {
    const [featuredRes, newestRes, filters] = await Promise.all([
      listProducts({ sort: "rating", limit: 4 }),
      listProducts({ sort: "newest", limit: 4 }),
      getFilterOptions(),
    ]);
    featuredProducts = featuredRes.products;
    newArrivals = newestRes.products;
    categories = filters.categories;
  } catch {
    // Graceful fallback if DB is not connected yet
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="rounded-xl border border-slate-200 bg-slate-900 px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            ShopNest Store
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Everyday Essentials, Delivered to Your Door
          </h1>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            Shop curated electronics, fashion, accessories, and home goods with
            simple Cash on Delivery and easy 7-day returns.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              <span>Shop All Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center rounded-md border border-slate-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
          <Link
            href="/categories"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            View all
          </Link>
        </div>
        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Categories will appear here once products are added.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/categories/${encodeURIComponent(cat)}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 font-medium capitalize text-slate-800 hover:border-slate-300 hover:bg-slate-100"
              >
                <span>{cat}</span>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Featured Products</h2>
          <Link
            href="/products?sort=rating"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            See all
          </Link>
        </div>
        {featuredProducts.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No products available yet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">New Arrivals</h2>
          <Link
            href="/products?sort=newest"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            See all
          </Link>
        </div>
        {newArrivals.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
