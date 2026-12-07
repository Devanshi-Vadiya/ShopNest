"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  productSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import type { ActionResult } from "@/types";

function parseCommaList(input: string, fallback: string[]): string[] {
  const items = input
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
}

function revalidateStorefront(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

export async function createProductAction(
  values: ProductFormValues
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in first." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const images = parseCommaList(parsed.data.imagesText, []);
    if (images.length === 0) {
      return {
        success: false,
        message: "Please provide at least one valid image URL.",
        fieldErrors: { imagesText: ["At least one image URL is required"] },
      };
    }

    const variants = parseCommaList(parsed.data.variantsText || "Default", [
      "Default",
    ]);

    const created = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants,
      isActive: parsed.data.isActive,
    });

    revalidateStorefront(created._id);

    return {
      success: true,
      message: "Product created successfully.",
      data: { id: created._id },
    };
  } catch {
    return {
      success: false,
      message: "Failed to create product.",
    };
  }
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in first." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const images = parseCommaList(parsed.data.imagesText, []);
    if (images.length === 0) {
      return {
        success: false,
        message: "Please provide at least one image URL.",
        fieldErrors: { imagesText: ["At least one image URL is required"] },
      };
    }

    const variants = parseCommaList(parsed.data.variantsText || "Default", [
      "Default",
    ]);

    const updated = await updateProduct(productId, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants,
      isActive: parsed.data.isActive,
    });

    if (!updated) {
      return { success: false, message: "Product not found." };
    }

    revalidateStorefront(productId);

    return {
      success: true,
      message: "Product updated successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to update product.",
    };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in first." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  try {
    const res = await deleteProduct(productId);
    if (!res) {
      return { success: false, message: "Product not found." };
    }

    revalidateStorefront(productId);

    return {
      success: true,
      message: res.soft
        ? "Product archived (it is part of existing orders)."
        : "Product deleted permanently.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to delete product.",
    };
  }
}
