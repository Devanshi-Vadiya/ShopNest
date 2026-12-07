import Link from "next/link";
import { getAdminOrders } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/constants";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || "PENDING";
  const search = sp.search || "";
  const page = Math.max(1, Number(sp.page || "1"));

  const { orders, total, totalPages } = await getAdminOrders({
    status: activeStatus,
    search,
    page,
    limit: 15,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
          <p className="text-sm text-slate-600">{total} matching order(s)</p>
        </div>

        <form method="GET" action="/admin/orders" className="flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((status) => (
          <Link
            key={status}
            href={`/admin/orders?status=${status}${
              search ? `&search=${encodeURIComponent(search)}` : ""
            }`}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
              activeStatus === status
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {status.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No orders found for this filter.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const customer =
                  typeof order.user === "object"
                    ? `${order.user.name} (${order.user.email})`
                    : "Customer";
                return (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{customer}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{order.items.length}</td>
                    <td className="px-4 py-3 font-medium">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/admin/orders?status=${activeStatus}&page=${page - 1}`}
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
              href={`/admin/orders?status=${activeStatus}&page=${page + 1}`}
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
