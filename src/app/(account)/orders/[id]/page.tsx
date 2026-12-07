import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/constants";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderActionButtons } from "@/components/orders/OrderActionButtons";
import { STATUS_LABELS } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;
  const order = await getOrderById(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/orders"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <OrderActionButtons
        orderId={order._id}
        currentStatus={order.status}
        role="USER"
        deliveredAt={order.deliveredAt}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Items</h2>
            <div className="mt-3 divide-y divide-slate-200">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.product}-${idx}`}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/products/${item.product}`}
                      className="font-medium text-slate-900 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Variant: {item.variant} &times; {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Status Timeline
            </h2>
            <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="text-sm">
                  <p className="font-semibold text-slate-900">
                    {STATUS_LABELS[entry.status]}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      ({entry.role})
                    </span>
                  </p>
                  {entry.note && (
                    <p className="text-xs text-slate-600">{entry.note}</p>
                  )}
                  <p className="text-xs text-slate-400">
                    {new Date(entry.changedAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5 text-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Shipping Address
            </h2>
            <p className="mt-2 font-medium text-slate-800">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="mt-1 text-slate-600">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm">
            <h2 className="text-base font-semibold text-slate-900">Summary</h2>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>
                  {order.shippingFee === 0
                    ? "Free"
                    : formatPrice(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total (COD)</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
