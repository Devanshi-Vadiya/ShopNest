"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

interface FilterOptions {
  categories: string[];
  subCategories: string[];
  brands: string[];
}

export function ProductsFilterSidebar({ options }: { options: FilterOptions }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const currentCategory = searchParams.get("category") || "";
  const currentSubCategory = searchParams.get("subCategory") || "";
  const currentBrand = searchParams.get("brand") || "";
  const currentSort = searchParams.get("sort") || "newest";

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: search.trim(), minPrice, maxPrice });
  };

  const handleReset = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  return (
    <aside className="space-y-6 rounded-lg border border-slate-200 bg-white p-4">
      <form onSubmit={handleSearchSubmit} className="space-y-3">
        <label
          htmlFor="product-search"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Search
        </label>
        <div className="flex gap-1.5">
          <input
            id="product-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search products"
            className="rounded-md bg-slate-900 px-2.5 text-white hover:bg-slate-800"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div>
        <label
          htmlFor="sort-select"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Sort By
        </label>
        <select
          id="sort-select"
          value={currentSort}
          onChange={(e) => updateParams({ sort: e.target.value })}
          className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Categories
        </p>
        <div className="mt-2 space-y-1">
          <button
            type="button"
            onClick={() => updateParams({ category: "", subCategory: "" })}
            className={`block w-full rounded px-2 py-1 text-left text-sm ${
              !currentCategory
                ? "bg-slate-900 font-medium text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            All Categories
          </button>
          {options.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateParams({ category: cat, subCategory: "" })}
              className={`block w-full rounded px-2 py-1 text-left text-sm capitalize ${
                currentCategory === cat
                  ? "bg-slate-900 font-medium text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {options.subCategories.length > 0 && (
        <div>
          <label
            htmlFor="subcategory-select"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Subcategory
          </label>
          <select
            id="subcategory-select"
            value={currentSubCategory}
            onChange={(e) => updateParams({ subCategory: e.target.value })}
            className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-slate-900 focus:outline-none"
          >
            <option value="">All Subcategories</option>
            {options.subCategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      )}

      {options.brands.length > 0 && (
        <div>
          <label
            htmlFor="brand-select"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Brand
          </label>
          <select
            id="brand-select"
            value={currentBrand}
            onChange={(e) => updateParams({ brand: e.target.value })}
            className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
          >
            <option value="">All Brands</option>
            {options.brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>
      )}

      <form onSubmit={handleSearchSubmit} className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Price Range (₹)
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            aria-label="Minimum price"
            className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            aria-label="Maximum price"
            className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-md border border-slate-300 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Apply Price
        </button>
      </form>

      <button
        type="button"
        onClick={handleReset}
        className="w-full rounded-md bg-slate-100 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200"
      >
        Reset Filters
      </button>
    </aside>
  );
}
