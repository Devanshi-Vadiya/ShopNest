import { z } from "zod";

export const cartSyncItemSchema = z.object({
  productId: z.string().min(1),
  variant: z.string().trim().min(1).default("Default"),
  quantity: z.coerce.number().int().min(1),
});

export const cartSyncSchema = z.object({
  items: z.array(cartSyncItemSchema),
  mode: z.enum(["merge", "replace"]).optional().default("replace"),
});
