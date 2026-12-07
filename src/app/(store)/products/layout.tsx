import { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import { ProductsFilterSidebar } from "@/components/store/ProductsFilterSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let options = {
    categories: [] as string[],
    subCategories: [] as string[],
    brands: [] as string[],
  };

  try {
    options = await getFilterOptions();
  } catch {
    // Graceful fallback if DB is not connected yet
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <div>
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-lg border border-slate-200 bg-slate-100" />
            }
          >
            <ProductsFilterSidebar options={options} />
          </Suspense>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
