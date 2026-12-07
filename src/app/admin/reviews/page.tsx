import { getAllAdminReviews } from "@/lib/services/review.service";
import { DeleteReviewButton } from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await getAllAdminReviews();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Reviews Moderation</h1>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {reviews.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No reviews submitted yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {r.productName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {typeof r.user === "object" ? r.user.name : "Customer"}
                  </td>
                  <td className="px-4 py-3 font-semibold">{r.rating} / 5</td>
                  <td className="max-w-md px-4 py-3 text-slate-700">
                    {r.comment}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteReviewButton reviewId={r._id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
