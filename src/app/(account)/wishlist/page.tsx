"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatPrice } from "@/lib/constants";
import type { ProductDTO } from "@/types";

export default function WishlistPage() {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const remove = useWishlistStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;

    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    Promise.all(
      productIds.map((id) =>
        fetch(`/api/products/${id}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => data?.product || null)
          .catch(() => null)
      )
    ).then((results) => {
      if (!cancelled) {
        setProducts(results.filter(Boolean) as ProductDTO[]);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [productIds, hasHydrated]);

  if (!hasHydrated || loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
      <p className="mt-1 text-sm text-slate-600">
        Products you have saved for later.
      </p>

      {products.length === 0 ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-10 text-center">
          <Heart className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm text-slate-600">
            Your wishlist is empty.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex gap-4 rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-slate-100">
                <Image
                  src={product.images[0] || "/images/logo.svg"}
                  alt={product.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col">
                <Link
                  href={`/products/${product._id}`}
                  className="font-semibold text-slate-900 hover:underline"
                >
                  {product.name}
                </Link>
                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  {formatPrice(product.price)}
                </p>
                <div className="mt-auto flex items-center gap-2 pt-3">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() =>
                      addItem(
                        {
                          productId: product._id,
                          name: product.name,
                          price: product.price,
                          image: product.images[0] || "/images/logo.svg",
                          variant: product.variants[0] || "Default",
                          stock: product.stock,
                        },
                        1
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span>
                      {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(product._id)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
