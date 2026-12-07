"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  orderStatusUpdateSchema,
  shippingAddressSchema,
  type ShippingAddressValues,
} from "@/lib/validations/checkout.schema";
import {
  placeOrderFromCart,
  updateOrderStatus,
} from "@/lib/services/order.service";
import type { ActionResult, OrderStatus } from "@/types";

export async function placeOrderAction(
  values: ShippingAddressValues
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in to place an order." };
  }

  const parsed = shippingAddressSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping address.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId: string | null = null;

  try {
    const result = await placeOrderFromCart(user.id, parsed.data);
    if (!result.success || !result.order) {
      return {
        success: false,
        message: result.message,
      };
    }
    createdOrderId = result.order._id;

    revalidatePath("/products");
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch {
    return {
      success: false,
      message: "Failed to place order. Please try again.",
    };
  }

  // redirect() must be called outside try/catch
  redirect(`/orders/${createdOrderId}/success`);
}

export async function updateOrderStatusAction(params: {
  orderId: string;
  nextStatus: OrderStatus;
  note?: string;
}): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in first." };
  }

  const parsed = orderStatusUpdateSchema.safeParse(params);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update request.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await updateOrderStatus({
      orderId: parsed.data.orderId,
      nextStatus: parsed.data.nextStatus,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!result.success) {
      return {
        success: false,
        message: result.message,
      };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: result.message,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}
