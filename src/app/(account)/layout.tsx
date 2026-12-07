import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/orders");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Account
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-slate-900">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>

            <nav className="mt-4 flex flex-col gap-1">
              <Link
                href="/orders"
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200/70"
              >
                My Orders
              </Link>
              <Link
                href="/wishlist"
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200/70"
              >
                Wishlist
              </Link>
              <Link
                href="/account"
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200/70"
              >
                Profile
              </Link>
            </nav>
          </aside>
          <main>{children}</main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
