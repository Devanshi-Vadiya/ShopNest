import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="max-w-md rounded-lg border border-rose-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-rose-700">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            You do not have administrator permissions to view this page.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 md:flex-row">
      <aside className="w-full shrink-0 bg-slate-900 text-slate-100 md:w-64">
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link href="/admin" className="text-base font-bold tracking-tight">
            ShopNest Admin
          </Link>
        </div>
        <nav className="flex flex-wrap gap-1 p-3 md:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/"
            className="mt-2 flex items-center gap-2.5 rounded-md border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white md:mt-6"
          >
            <Store className="h-4 w-4" />
            <span>Back to Store</span>
          </Link>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <p className="text-sm font-medium text-slate-600">
            Admin Panel
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {user.name} ({user.email})
          </p>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
