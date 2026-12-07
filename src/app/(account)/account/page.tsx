import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
      <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-md bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">Name</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {user.name}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">
            Email
          </dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {user.email}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">Role</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {user.role}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          View My Orders
        </Link>
        <Link
          href="/wishlist"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          View Wishlist
        </Link>
      </div>
    </div>
  );
}
