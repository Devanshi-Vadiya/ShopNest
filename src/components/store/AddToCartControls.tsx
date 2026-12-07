"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import type { ProductDTO } from "@/types";
import { useCartStore } from "@/lib/stores/cart.store";
import { WishlistButton } from "./WishlistButton";

export function AddToCartControls({ product }: { product: ProductDTO }) {
  const variants = product.variants.length > 0 ? product.variants : ["Default"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const outOfStock = product.stock <= 0;
  const imageSrc = product.images[0] || "/images/logo.svg";

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product._id,
        name: product.name,
        price: product.price,
        image: imageSrc,
        variant: selectedVariant,
        stock: product.stock,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Variant
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSelectedVariant(v)}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedVariant === v
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Quantity
        </label>
        <div className="mt-2 inline-flex items-center rounded-md border border-slate-200">
          <button
            type="button"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            disabled={outOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="px-3 py-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
            </>
          )}
        </button>

        <WishlistButton productId={product._id} />
      </div>
    </div>
  );
}
