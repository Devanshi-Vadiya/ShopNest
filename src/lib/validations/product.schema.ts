import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description is too long"),
  price: z.coerce
    .number()
    .min(1, "Price must be at least 1")
    .max(10000000, "Price is too high"),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").toLowerCase(),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required")
    .toLowerCase(),
  brand: z.string().trim().min(1, "Brand is required"),
  imagesText: z
    .string()
    .trim()
    .min(1, "At least one image URL is required"),
  variantsText: z.string().trim().optional().default("Default"),
  isActive: z.boolean().optional().default(true),
});

export const productApiSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().min(1),
  stock: z.coerce.number().int().min(0),
  category: z.string().trim().min(2).toLowerCase(),
  subCategory: z.string().trim().min(2).toLowerCase(),
  brand: z.string().trim().min(1),
  images: z.array(z.string().trim().url("Invalid image URL")).min(1),
  variants: z.array(z.string().trim().min(1)).min(1).default(["Default"]),
  isActive: z.boolean().optional().default(true),
});

export const productPatchSchema = productApiSchema.partial();

export type ProductFormValues = z.infer<typeof productSchema>;
