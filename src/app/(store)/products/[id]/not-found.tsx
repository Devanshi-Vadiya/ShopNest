import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-12 text-center">
      <h2 className="text-xl font-bold text-slate-900">Product Not Found</h2>
      <p className="mt-2 text-sm text-slate-600">
        The product you are looking for does not exist or is no longer available.
      </p>
      <Link
        href="/products"
        className="mt-5 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
      >
        Browse Products
      </Link>
    </div>
  );
}
