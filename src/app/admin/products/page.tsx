import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { getFilterOptions, listProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/constants";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const search = sp.search || "";
  const category = sp.category || "";
  const page = Math.max(1, Number(sp.page || "1"));

  const [{ products, total, totalPages }, filterOpts] = await Promise.all([
    listProducts({
      search,
      category,
      page,
      limit: 12,
      includeInactive: true,
    }),
    getFilterOptions(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Products</h1>
          <p className="text-sm text-slate-600">{total} product(s) total</p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      </div>

      <form
        method="GET"
        action="/admin/products"
        className="flex flex-wrap gap-2"
      >
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search by name or brand..."
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
        />
        <select
          name="category"
          defaultValue={category}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize"
        >
          <option value="">All Categories</option>
          {filterOpts.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white"
        >
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {products.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No products found.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-slate-100">
                        <Image
                          src={p.images[0] || "/images/logo.svg"}
                          alt={p.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <span className="font-medium text-slate-900">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600">
                    {p.category} / {p.subCategory}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    {p.rating.toFixed(1)} ({p.numReviews})
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        p.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-3">
                      <Link
                        href={`/admin/products/${p._id}/edit`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton
                        productId={p._id}
                        productName={p.name}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/admin/products?page=${page - 1}`}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/admin/products?page=${page + 1}`}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
