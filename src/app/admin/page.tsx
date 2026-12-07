import { Suspense } from "react";
import Link from "next/link";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatPrice } from "@/lib/constants";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import type { OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

async function AdminDashboardContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total },
    { label: "Pending", value: stats.orders.pending },
    { label: "In Progress", value: stats.orders.inProgress },
    { label: "Delivered", value: stats.orders.delivered },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected },
    { label: "Return Requests", value: stats.orders.returnRequests },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week", value: stats.revenue.thisWeek },
    { label: "Last Week", value: stats.revenue.lastWeek },
  ];

  return (
    <div className="space-y-8">
      {/* Revenue Ledger Cards */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Revenue Ledger (Delivered Sales - Approved Refunds)
          </h2>
          <span className="text-sm font-bold text-slate-900">
            All-Time Net: {formatPrice(stats.revenue.total)}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Statistics */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Order Statistics
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-1.5 text-xl font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Store Overview + Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Manage all orders &rarr;
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-2.5 pr-3 font-medium">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-slate-900 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">
                        {order.customerName}
                      </td>
                      <td className="py-2.5 pr-3 font-medium">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-2.5">
                        <OrderStatusBadge
                          status={order.status as OrderStatus}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Active Products</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {stats.catalog.totalProducts}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Customers</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {stats.catalog.totalCustomers}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Low Stock Alerts (&le; 5)
            </h2>
            {stats.lowStockProducts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                All products are well stocked.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {stats.lowStockProducts.map((p) => (
                  <li
                    key={p._id}
                    className="flex items-center justify-between py-2"
                  >
                    <Link
                      href={`/admin/products/${p._id}/edit`}
                      className="truncate pr-2 font-medium text-slate-800 hover:underline"
                    >
                      {p.name}
                    </Link>
                    <span className="shrink-0 rounded bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Dashboard</h1>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-lg bg-slate-200" />
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}
