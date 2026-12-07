import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cartItems = await getUserCart(user.id);

  if (cartItems.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-10 text-center">
        <h1 className="text-xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products to your cart before checking out.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Shop Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Checkout</h1>
      <CheckoutForm defaultName={user.name} initialCartItems={cartItems} />
    </div>
  );
}
