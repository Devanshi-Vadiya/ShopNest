import Link from "next/link";
import { createProductAction } from "@/actions/product.actions";
import { ProductForm } from "@/components/admin/ProductForm";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/admin/products"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Add New Product
        </h1>
      </div>
      <ProductForm
        submitLabel="Create Product"
        onSubmitAction={createProductAction}
      />
    </div>
  );
}
