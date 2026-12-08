import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { DEFAULT_PRODUCTS } from "@/lib/default-products";
import type { ProductDTO } from "@/types";

let defaultInitPromise: Promise<void> | null = null;

async function ensureDefaultProducts() {
  if (!defaultInitPromise) {
    defaultInitPromise = (async () => {
      const existingCount = await Product.countDocuments();
      if (existingCount <= 1) {
        const existingDocs = await Product.find({}, { name: 1 }).lean();
        const existingNames = new Set(existingDocs.map((d) => d.name));
        const toInsert = DEFAULT_PRODUCTS.filter(
          (p) => !existingNames.has(p.name)
        );
        if (toInsert.length > 0) {
          await Product.insertMany(toInsert);
        }
      }
    })().catch(() => {
      defaultInitPromise = null;
    });
  }
  await defaultInitPromise;
}

export interface ProductFilterParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

function serializeProduct(doc: Record<string, unknown>): ProductDTO {
  return {
    _id: String(doc._id),
    name: String(doc.name),
    description: String(doc.description),
    price: Number(doc.price),
    stock: Number(doc.stock),
    category: String(doc.category),
    subCategory: String(doc.subCategory),
    brand: String(doc.brand),
    images: Array.isArray(doc.images) ? doc.images.map(String) : [],
    variants: Array.isArray(doc.variants) ? doc.variants.map(String) : ["Default"],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isActive: Boolean(doc.isActive),
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : undefined,
  };
}

export async function listProducts(params: ProductFilterParams = {}) {
  await connectToDatabase();
  await ensureDefaultProducts();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
  } = params;

  const query: Record<string, unknown> = {};
  if (!includeInactive) {
    query.isActive = true;
  }
  if (category) {
    query.category = category.toLowerCase();
  }
  if (subCategory) {
    query.subCategory = subCategory.toLowerCase();
  }
  if (brand) {
    query.brand = new RegExp(`^${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) {
      query.price = priceFilter;
    }
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "price_asc") sortObj = { price: 1 };
  else if (sort === "price_desc") sortObj = { price: -1 };
  else if (sort === "rating") sortObj = { rating: -1, numReviews: -1 };

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(48, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(query).sort(sortObj).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(query),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const query: Record<string, unknown> = { _id: id };
  if (!includeInactive) {
    query.isActive = true;
  }

  const doc = await Product.findOne(query).lean();
  if (!doc) return null;
  return serializeProduct(doc as unknown as Record<string, unknown>);
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Product.find({
    _id: { $ne: productId },
    category: category.toLowerCase(),
    isActive: true,
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export async function getFilterOptions() {
  await connectToDatabase();
  await ensureDefaultProducts();
  const [categories, subCategories, brands] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("subCategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  return {
    categories: (categories as string[]).sort(),
    subCategories: (subCategories as string[]).sort(),
    brands: (brands as string[]).sort(),
  };
}

export async function createProduct(data: {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isActive?: boolean;
}) {
  await connectToDatabase();
  const created = await Product.create(data);
  return serializeProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    isActive: boolean;
  }>
) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const updated = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
  if (!updated) return null;
  return serializeProduct(updated as unknown as Record<string, unknown>);
}

export async function deleteProduct(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    const softDeleted = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).lean();
    return softDeleted ? { deleted: true, soft: true } : null;
  }

  const deleted = await Product.findByIdAndDelete(id).lean();
  return deleted ? { deleted: true, soft: false } : null;
}
