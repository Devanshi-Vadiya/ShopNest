import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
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
    <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-6 text-center sm:p-8">
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
      <h1 className="mt-3 text-2xl font-bold text-slate-900">
        Order Placed Successfully!
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Order Number:{" "}
        <span className="font-semibold text-slate-900">
          {order.orderNumber}
        </span>{" "}
        • Status: <span className="font-semibold text-amber-700">Pending</span>
      </p>

      <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 p-4 text-left text-sm">
        <p className="font-semibold text-slate-900">Shipping To:</p>
        <p className="mt-1 text-slate-700">
          {order.shippingAddress.fullName}, {order.shippingAddress.addressLine},{" "}
          {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
          {order.shippingAddress.pincode}
        </p>

        <div className="mt-4 border-t border-slate-200 pt-3">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between py-1">
              <span>
                {item.name} ({item.variant}) &times; {item.quantity}
              </span>
              <span className="font-medium">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
            <span>Total (Cash on Delivery)</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
