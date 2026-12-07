import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] || "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const { products } = await listProducts({
    category,
    subCategory,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/categories" className="hover:text-slate-900">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(category)}`}
          className="capitalize hover:text-slate-900"
        >
          {category}
        </Link>
        {subCategory && (
          <>
            <span>/</span>
            <span className="font-medium capitalize text-slate-900">
              {subCategory}
            </span>
          </>
        )}
      </div>

      <h1 className="mt-3 text-2xl font-bold capitalize text-slate-900">
        {subCategory ? `${category} — ${subCategory}` : category}
      </h1>

      {products.length === 0 ? (
        <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-10 text-center">
          <p className="text-sm text-slate-600">
            No products found in this category.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
