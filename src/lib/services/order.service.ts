import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order from "@/models/Order";
import RevenueEntry from "@/models/RevenueEntry";
import { calculateShippingFee } from "@/lib/constants";
import {
  canTransition,
  RESTORE_STOCK_STATUSES,
} from "@/lib/order-status";
import type {
  OrderDTO,
  OrderStatus,
  ShippingAddressDTO,
  UserRole,
} from "@/types";

function serializeOrder(doc: Record<string, unknown>): OrderDTO {
  const userVal = doc.user as Record<string, unknown> | string;
  const serializedUser =
    typeof userVal === "object" && userVal !== null && "email" in userVal
      ? {
          _id: String(userVal._id),
          name: String(userVal.name || ""),
          email: String(userVal.email || ""),
        }
      : String(userVal);

  const items = Array.isArray(doc.items)
    ? doc.items.map((i: Record<string, unknown>) => ({
        product: String(i.product),
        name: String(i.name),
        image: String(i.image),
        price: Number(i.price),
        variant: String(i.variant),
        quantity: Number(i.quantity),
      }))
    : [];

  const history = Array.isArray(doc.statusHistory)
    ? doc.statusHistory.map((h: Record<string, unknown>) => ({
        status: h.status as OrderStatus,
        changedBy: String(h.changedBy),
        role: h.role as UserRole,
        note: h.note ? String(h.note) : undefined,
        changedAt: new Date(String(h.changedAt)).toISOString(),
      }))
    : [];

  return {
    _id: String(doc._id),
    orderNumber: String(doc.orderNumber),
    user: serializedUser,
    items,
    shippingAddress: doc.shippingAddress as ShippingAddressDTO,
    subtotal: Number(doc.subtotal),
    shippingFee: Number(doc.shippingFee),
    total: Number(doc.total),
    paymentMethod: "COD",
    status: doc.status as OrderStatus,
    statusHistory: history,
    deliveredAt: doc.deliveredAt
      ? new Date(String(doc.deliveredAt)).toISOString()
      : null,
    createdAt: new Date(String(doc.createdAt)).toISOString(),
    updatedAt: new Date(String(doc.updatedAt)).toISOString(),
  };
}

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: ShippingAddressDTO
): Promise<{ success: boolean; message: string; order?: OrderDTO; statusCode?: number }> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { success: false, message: "Invalid user", statusCode: 400 };
  }
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return {
      success: false,
      message: "Your cart is empty.",
      statusCode: 400,
    };
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = productMap.get(item.product.toString());
    if (!product) {
      return {
        success: false,
        message: "One or more products in your cart are no longer available.",
        statusCode: 409,
      };
    }
    if (product.stock < item.quantity) {
      return {
        success: false,
        message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        statusCode: 409,
      };
    }

    subtotal += product.price * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || "/images/logo.svg",
      price: product.price,
      variant: item.variant,
      quantity: item.quantity,
    });
  }

  // Decrement stock atomically with stock >= quantity guard
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  for (const item of orderItems) {
    const res = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.quantity }, isActive: true },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!res) {
      // Rollback previously decremented stock
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, {
          $inc: { stock: prev.quantity },
        });
      }
      return {
        success: false,
        message: `Insufficient stock for "${item.name}". Please update your cart.`,
        statusCode: 409,
      };
    }
    decremented.push({ productId: item.product, quantity: item.quantity });
  }

  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(
    100 + Math.random() * 900
  )}`;

  const order = await Order.create({
    orderNumber,
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { items: [] });

  return {
    success: true,
    message: "Order placed successfully.",
    order: serializeOrder(order.toObject() as unknown as Record<string, unknown>),
    statusCode: 201,
  };
}

export async function getUserOrders(
  userId: string,
  filter = "all"
): Promise<OrderDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const query: Record<string, unknown> = { user: userId };
  if (filter === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filter === "delivered") {
    query.status = "DELIVERED";
  } else if (filter === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filter === "returns") {
    query.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const docs = await Order.find(query).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>));
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const { status = "PENDING", search = "", page = 1, limit = 15 } = params;

  const query: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    query.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    const User = (await import("@/models/User")).default;
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    query.$or = [
      { orderNumber: regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    orders: docs.map((d) =>
      serializeOrder(d as unknown as Record<string, unknown>)
    ),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getOrderById(
  orderId: string,
  requesterId: string,
  requesterRole: UserRole
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();
  if (!doc) return null;

  const ownerId =
    typeof doc.user === "object" && doc.user !== null && "_id" in doc.user
      ? String((doc.user as { _id: unknown })._id)
      : String(doc.user);

  if (requesterRole !== "ADMIN" && ownerId !== requesterId) {
    return null;
  }

  return serializeOrder(doc as unknown as Record<string, unknown>);
}

export async function updateOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<{
  success: boolean;
  message: string;
  statusCode: number;
  order?: OrderDTO;
}> {
  const { orderId, nextStatus, actorId, actorRole, note } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { success: false, message: "Invalid order ID", statusCode: 400 };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId);
  if (!order) {
    return { success: false, message: "Order not found", statusCode: 404 };
  }

  if (actorRole !== "ADMIN" && order.user.toString() !== actorId) {
    return { success: false, message: "Forbidden", statusCode: 403 };
  }

  const rule = canTransition(
    order.status,
    nextStatus,
    actorRole,
    order.deliveredAt
  );
  if (!rule) {
    return {
      success: false,
      message: `Transition from ${order.status} to ${nextStatus} is not allowed.`,
      statusCode: 409,
    };
  }

  if (rule.requiresReason && (!note || note.trim().length < 3)) {
    return {
      success: false,
      message: "Please provide a short reason (at least 3 characters).",
      statusCode: 400,
    };
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: note?.trim() || undefined,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    return {
      success: false,
      message: "Order status was already updated. Please refresh.",
      statusCode: 409,
    };
  }

  // Stock restoration
  if (RESTORE_STOCK_STATUSES.includes(nextStatus)) {
    for (const item of updated.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  // Revenue ledger entries
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
    });
  }

  return {
    success: true,
    message: `Order updated to ${nextStatus}.`,
    statusCode: 200,
    order: serializeOrder(updated.toObject() as unknown as Record<string, unknown>),
  };
}
