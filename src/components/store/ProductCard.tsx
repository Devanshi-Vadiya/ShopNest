"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Star } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatPrice } from "@/lib/constants";
import { useCartStore } from "@/lib/stores/cart.store";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product }: { product: ProductDTO }) {
  const addItem = useCartStore((s) => s.addItem);
  const imageSrc = product.images[0] || "/images/logo.svg";
  const defaultVariant = product.variants[0] || "Default";
  const outOfStock = product.stock <= 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow hover:shadow-sm">
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100"
      >
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 25vw"
          className="object-cover"
        />
        {outOfStock && (
          <span className="absolute left-2 top-2 rounded bg-slate-900/85 px-2 py-0.5 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {product.brand}
            </p>
            <Link
              href={`/products/${product._id}`}
              className="mt-0.5 line-clamp-1 font-semibold text-slate-900 hover:underline"
            >
              {product.name}
            </Link>
          </div>
          <WishlistButton productId={product._id} compact />
        </div>

        <div className="mt-2 flex items-center gap-1 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-slate-800">
            {product.rating.toFixed(1)}
          </span>
          <span>({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-base font-bold text-slate-900">
            {formatPrice(product.price)}
          </span>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() =>
              addItem(
                {
                  productId: product._id,
                  name: product.name,
                  price: product.price,
                  image: imageSrc,
                  variant: defaultVariant,
                  stock: product.stock,
                },
                1
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{outOfStock ? "Sold Out" : "Add"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
