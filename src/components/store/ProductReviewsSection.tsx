import { BadgeCheck, Star } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  canUserReviewProduct,
  getProductReviews,
} from "@/lib/services/review.service";
import { ReviewForm } from "./ReviewForm";

export async function ProductReviewsSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getSessionUser(),
  ]);

  const canReview = user
    ? await canUserReviewProduct(user.id, productId)
    : false;

  const existingUserReview = user
    ? reviews.find((r) => {
        const uid = typeof r.user === "object" ? r.user._id : r.user;
        return uid === user.id;
      }) || null
    : null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Customer Reviews
          </h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900">
              {rating.toFixed(1)}
            </span>
            <span>based on {numReviews} reviews</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div>
          {canReview ? (
            <ReviewForm
              productId={productId}
              existingReview={existingUserReview}
            />
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              {user
                ? "Only customers who have received this product in a delivered order can write a review."
                : "Log in with an account that has purchased and received this product to write a review."}
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No reviews yet for this product.
            </p>
          ) : (
            reviews.map((review) => {
              const reviewerName =
                typeof review.user === "object"
                  ? review.user.name
                  : "Customer";
              return (
                <div
                  key={review._id}
                  className="rounded-lg border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {reviewerName}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified Purchase
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
