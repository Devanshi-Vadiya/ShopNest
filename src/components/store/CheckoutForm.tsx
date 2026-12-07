"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  shippingAddressSchema,
  type ShippingAddressValues,
} from "@/lib/validations/checkout.schema";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { calculateShippingFee, formatPrice } from "@/lib/constants";
import type { CartItemDTO } from "@/types";

export function CheckoutForm({
  defaultName,
  initialCartItems,
}: {
  defaultName: string;
  initialCartItems: CartItemDTO[];
}) {
  const clearCart = useCartStore((s) => s.clearCart);
  const [serverError, setServerError] = useState("");
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const subtotal = initialCartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const onSubmit = (values: ShippingAddressValues) => {
    setServerError("");
    startTransition(async () => {
      // Clear local cart optimistically only after order succeeds or let redirect happen
      clearCart();
      const res = await placeOrderAction(values);
      if (res && !res.success) {
        setServerError(res.message);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          Shipping Address
        </h2>

        {serverError && (
          <div
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              {...register("fullName")}
              aria-describedby={errors.fullName ? "err-fullName" : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.fullName && (
              <p id="err-fullName" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-sm font-medium text-slate-700"
            >
              Phone Number (10 digits)
            </label>
            <input
              id="checkout-phone"
              type="tel"
              {...register("phone")}
              placeholder="9876543210"
              aria-describedby={errors.phone ? "err-phone" : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.phone && (
              <p id="err-phone" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-address"
            className="block text-sm font-medium text-slate-700"
          >
            Address Line
          </label>
          <input
            id="checkout-address"
            type="text"
            {...register("addressLine")}
            placeholder="House no, Street, Area"
            aria-describedby={errors.addressLine ? "err-address" : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.addressLine && (
            <p id="err-address" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="checkout-city"
              className="block text-sm font-medium text-slate-700"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "err-city" : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.city && (
              <p id="err-city" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-sm font-medium text-slate-700"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-describedby={errors.state ? "err-state" : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.state && (
              <p id="err-state" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="block text-sm font-medium text-slate-700"
            >
              Pincode (6 digits)
            </label>
            <input
              id="checkout-pincode"
              type="text"
              {...register("pincode")}
              placeholder="380001"
              aria-describedby={errors.pincode ? "err-pincode" : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.pincode && (
              <p id="err-pincode" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Payment Method: Cash on Delivery (COD)
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Pay in cash when your order is delivered.
          </p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-md bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending ? "Placing Order..." : "Place Order (Cash on Delivery)"}
        </button>
      </form>

      <div className="h-fit rounded-lg border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
        <div className="mt-4 divide-y divide-slate-200">
          {initialCartItems.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="flex justify-between py-2.5 text-sm"
            >
              <div>
                <p className="font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="font-medium text-slate-900">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
