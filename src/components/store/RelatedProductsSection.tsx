import { getRelatedProducts } from "@/lib/services/product.service";
import { ProductCard } from "./ProductCard";

export async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);

  if (related.length === 0) return null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
