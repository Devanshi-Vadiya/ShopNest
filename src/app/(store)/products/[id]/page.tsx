import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { getProductById, listProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/constants";
import { AddToCartControls } from "@/components/store/AddToCartControls";
import { BackButton } from "@/components/store/BackButton";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { RelatedProductsSection } from "@/components/store/RelatedProductsSection";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 12 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0] || "/images/logo.svg";

  return (
    <div>
      <div className="mb-4">
        <BackButton label="Back to products" />
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            <Link
              href={`/categories/${encodeURIComponent(product.category)}`}
              className="hover:text-slate-900"
            >
              {product.category}
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${encodeURIComponent(
                product.category
              )}/${encodeURIComponent(product.subCategory)}`}
              className="hover:text-slate-900"
            >
              {product.subCategory}
            </Link>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Brand: {product.brand}</p>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold text-slate-900">
                {product.rating.toFixed(1)}
              </span>
            </div>
            <span className="text-sm text-slate-500">
              ({product.numReviews} reviews)
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold text-slate-900">
            {formatPrice(product.price)}
          </p>

          <p className="mt-1 text-sm">
            {product.stock > 0 ? (
              <span className="font-medium text-emerald-700">
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="font-medium text-rose-600">Out of Stock</span>
            )}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mt-6">
            <AddToCartControls product={product} />
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mt-12 h-40 animate-pulse rounded-lg bg-slate-100" />
        }
      >
        <ProductReviewsSection
          productId={product._id}
          rating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="mt-12 h-48 animate-pulse rounded-lg bg-slate-100" />
        }
      >
        <RelatedProductsSection
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
