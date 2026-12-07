import Link from "next/link";
import { getFilterOptions } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  let categories: string[] = [];
  let subCategories: string[] = [];

  try {
    const filters = await getFilterOptions();
    categories = filters.categories;
    subCategories = filters.subCategories;
  } catch {
    // Graceful fallback
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">All Categories</h1>
      <p className="mt-1 text-sm text-slate-600">
        Browse products by category or subcategory.
      </p>

      {categories.length === 0 ? (
        <div className="mt-8 rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
          No categories found yet.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/categories/${encodeURIComponent(cat)}`}
              className="rounded-lg border border-slate-200 bg-white p-5 font-semibold capitalize text-slate-900 hover:border-slate-400"
            >
              {cat}
            </Link>
          ))}
        </div>
      )}

      {subCategories.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Subcategories</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {subCategories.map((sub) => (
              <Link
                key={sub}
                href={`/products?subCategory=${encodeURIComponent(sub)}`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm capitalize text-slate-700 hover:bg-slate-100"
              >
                {sub}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
