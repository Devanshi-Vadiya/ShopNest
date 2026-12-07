import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import type { CartItemDTO } from "@/types";

interface IncomingCartItem {
  productId: string;
  variant: string;
  quantity: number;
}

async function buildValidatedCartItems(
  rawItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  if (rawItems.length === 0) return [];

  const validIds = rawItems
    .map((item) => item.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) return [];

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  const productMap = new Map(
    products.map((p) => [p._id.toString(), p])
  );

  const mergedMap = new Map<string, CartItemDTO>();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product || product.stock <= 0) continue;

    const variant = item.variant || product.variants[0] || "Default";
    const key = `${item.productId}::${variant}`;
    const existing = mergedMap.get(key);
    const desiredQty = (existing ? existing.quantity : 0) + item.quantity;
    const clampedQty = Math.min(Math.max(1, desiredQty), product.stock);

    mergedMap.set(key, {
      productId: product._id.toString(),
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant,
      quantity: clampedQty,
      stock: product.stock,
    });
  }

  return Array.from(mergedMap.values());
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const rawItems: IncomingCartItem[] = cart.items.map((item) => ({
    productId: item.product.toString(),
    variant: item.variant,
    quantity: item.quantity,
  }));

  return buildValidatedCartItems(rawItems);
}

export async function syncUserCart(
  userId: string,
  incomingItems: IncomingCartItem[],
  mode: "merge" | "replace" = "replace"
): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  let combinedRaw: IncomingCartItem[] = incomingItems;

  if (mode === "merge") {
    const existingCart = await Cart.findOne({ user: userId }).lean();
    const existingRaw: IncomingCartItem[] = (existingCart?.items || []).map(
      (item) => ({
        productId: item.product.toString(),
        variant: item.variant,
        quantity: item.quantity,
      })
    );
    combinedRaw = [...existingRaw, ...incomingItems];
  }

  const validatedItems = await buildValidatedCartItems(combinedRaw);

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      user: userId,
      items: validatedItems.map((item) => ({
        product: new mongoose.Types.ObjectId(item.productId),
        variant: item.variant,
        quantity: item.quantity,
      })),
    },
    { upsert: true, new: true }
  );

  return validatedItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { items: [] },
    { upsert: true }
  );
}
