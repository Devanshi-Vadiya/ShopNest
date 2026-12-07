"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review.schema";
import { deleteReview, upsertReview } from "@/lib/services/review.service";
import type { ActionResult } from "@/types";

export async function saveReviewAction(values: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in to leave a review." };
  }

  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await upsertReview(
      user.id,
      parsed.data.productId,
      parsed.data.rating,
      parsed.data.comment
    );

    if (!res.success) {
      return { success: false, message: res.message };
    }

    revalidatePath(`/products/${parsed.data.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: res.message };
  } catch {
    return { success: false, message: "Failed to save review." };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    const res = await deleteReview(reviewId, user.id, user.role);
    if (!res.success) {
      return { success: false, message: res.message };
    }

    if (res.productId) {
      revalidatePath(`/products/${res.productId}`);
    }
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: res.message };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
