"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  productSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import type { ActionResult, ProductDTO } from "@/types";

interface ProductFormProps {
  initialProduct?: ProductDTO;
  submitLabel: string;
  onSubmitAction: (values: ProductFormValues) => Promise<ActionResult>;
}

export function ProductForm({
  initialProduct,
  submitLabel,
  onSubmitAction,
}: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverMessage, setServerMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as Resolver<ProductFormValues>,
    defaultValues: {
      name: initialProduct?.name || "",
      description: initialProduct?.description || "",
      price: initialProduct?.price ?? 0,
      stock: initialProduct?.stock ?? 0,
      category: initialProduct?.category || "",
      subCategory: initialProduct?.subCategory || "",
      brand: initialProduct?.brand || "",
      imagesText: initialProduct?.images.join(", ") || "",
      variantsText: initialProduct?.variants.join(", ") || "Default",
      isActive: initialProduct?.isActive ?? true,
    },
  });

  const onSubmit = (values: ProductFormValues) => {
    setServerMessage(null);
    startTransition(async () => {
      const res = await onSubmitAction(values);
      if (res.success) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setServerMessage({ type: "error", text: res.message });
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-2xl space-y-5 rounded-lg border border-slate-200 bg-white p-6"
    >
      {serverMessage && (
        <div
          role="alert"
          className={`rounded-md border px-3 py-2 text-sm ${
            serverMessage.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {serverMessage.text}
        </div>
      )}

      <div>
        <label
          htmlFor="prod-name"
          className="block text-sm font-medium text-slate-700"
        >
          Product Name
        </label>
        <input
          id="prod-name"
          type="text"
          {...register("name")}
          aria-describedby={errors.name ? "err-name" : undefined}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.name && (
          <p id="err-name" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-desc"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={3}
          {...register("description")}
          aria-describedby={errors.description ? "err-desc" : undefined}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.description && (
          <p id="err-desc" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price (₹)
          </label>
          <input
            id="prod-price"
            type="number"
            min="1"
            {...register("price")}
            aria-describedby={errors.price ? "err-price" : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.price && (
            <p id="err-price" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            min="0"
            {...register("stock")}
            aria-describedby={errors.stock ? "err-stock" : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.stock && (
            <p id="err-stock" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            placeholder="electronics"
            {...register("category")}
            aria-describedby={errors.category ? "err-category" : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.category && (
            <p
              id="err-category"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subCategory"
            className="block text-sm font-medium text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="prod-subCategory"
            type="text"
            placeholder="mobile"
            {...register("subCategory")}
            aria-describedby={
              errors.subCategory ? "err-subCategory" : undefined
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.subCategory && (
            <p
              id="err-subCategory"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            placeholder="NovaTech"
            {...register("brand")}
            aria-describedby={errors.brand ? "err-brand" : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.brand && (
            <p id="err-brand" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-images"
          className="block text-sm font-medium text-slate-700"
        >
          Image URLs (comma-separated)
        </label>
        <input
          id="prod-images"
          type="text"
          placeholder="https://images.unsplash.com/..."
          {...register("imagesText")}
          aria-describedby={errors.imagesText ? "err-images" : undefined}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.imagesText && (
          <p id="err-images" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-variants"
          className="block text-sm font-medium text-slate-700"
        >
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          placeholder="128GB Black, 256GB Silver"
          {...register("variantsText")}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="prod-active"
          type="checkbox"
          {...register("isActive")}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label
          htmlFor="prod-active"
          className="text-sm font-medium text-slate-700"
        >
          Active (visible on storefront)
        </label>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {isPending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
