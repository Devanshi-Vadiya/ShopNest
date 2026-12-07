import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-10 text-center">
      <h2 className="text-xl font-bold text-slate-900">Order Not Found</h2>
      <p className="mt-2 text-sm text-slate-600">
        This order does not exist or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
