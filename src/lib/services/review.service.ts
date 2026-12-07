import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";
import Order from "@/models/Order";
import Product from "@/models/Product";
import type { ReviewDTO, UserRole } from "@/types";

function serializeReview(doc: Record<string, unknown>): ReviewDTO {
  const userVal = doc.user as Record<string, unknown> | string;
  const serializedUser =
    typeof userVal === "object" && userVal !== null && "name" in userVal
      ? {
          _id: String(userVal._id),
          name: String(userVal.name || "Customer"),
          image: userVal.image ? String(userVal.image) : undefined,
        }
      : String(userVal);

  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: serializedUser,
    rating: Number(doc.rating),
    comment: String(doc.comment),
    createdAt: new Date(String(doc.createdAt)).toISOString(),
    updatedAt: new Date(String(doc.updatedAt)).toISOString(),
  };
}

export async function recalculateProductRating(productId: string) {
  if (!mongoose.Types.ObjectId.isValid(productId)) return;
  await connectToDatabase();

  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avg,
    numReviews: count,
  });
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => serializeReview(d as unknown as Record<string, unknown>));
}

export async function getAllAdminReviews(): Promise<
  (ReviewDTO & { productName?: string })[]
> {
  await connectToDatabase();
  const docs = await Review.find()
    .populate("user", "name image")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return docs.map((d) => {
    const raw = d as unknown as Record<string, unknown>;
    const prod = raw.product as Record<string, unknown> | string;
    const base = serializeReview({
      ...raw,
      product:
        typeof prod === "object" && prod !== null ? String(prod._id) : String(prod),
    });
    return {
      ...base,
      productName:
        typeof prod === "object" && prod !== null && "name" in prod
          ? String(prod.name)
          : "Product",
    };
  });
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }
  await connectToDatabase();

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  return Boolean(deliveredOrder);
}

export async function upsertReview(
  userId: string,
  productId: string,
  rating: number,
  comment: string
): Promise<{ success: boolean; message: string; statusCode: number }> {
  const allowed = await canUserReviewProduct(userId, productId);
  if (!allowed) {
    return {
      success: false,
      message: "You can only review products from a delivered order.",
      statusCode: 403,
    };
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { rating, comment },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(productId);

  return {
    success: true,
    message: "Review saved successfully.",
    statusCode: 200,
  };
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  actorRole: UserRole
): Promise<{
  success: boolean;
  message: string;
  productId?: string;
  statusCode: number;
}> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { success: false, message: "Invalid review ID", statusCode: 400 };
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { success: false, message: "Review not found", statusCode: 404 };
  }

  if (actorRole !== "ADMIN" && review.user.toString() !== actorId) {
    return { success: false, message: "Forbidden", statusCode: 403 };
  }

  const productId = review.product.toString();
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);

  return {
    success: true,
    message: "Review deleted.",
    productId,
    statusCode: 200,
  };
}
