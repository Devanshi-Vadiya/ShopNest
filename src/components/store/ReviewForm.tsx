"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, Trash2 } from "lucide-react";
import { deleteReviewAction, saveReviewAction } from "@/actions/review.actions";
import type { ReviewDTO } from "@/types";

export function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: ReviewDTO | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rating, setRating] = useState<number>(existingReview?.rating || 5);
  const [comment, setComment] = useState<string>(
    existingReview?.comment || ""
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (comment.trim().length < 5) {
      setFeedback({
        type: "error",
        text: "Review comment must be at least 5 characters.",
      });
      return;
    }

    startTransition(async () => {
      const res = await saveReviewAction({
        productId,
        rating,
        comment: comment.trim(),
      });
      if (res.success) {
        setFeedback({ type: "success", text: res.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  };

  const handleDelete = () => {
    if (!existingReview) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteReviewAction(existingReview._id);
      if (res.success) {
        setComment("");
        setRating(5);
        setFeedback({ type: "success", text: res.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-slate-50 p-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">
          {existingReview ? "Update Your Review" : "Write a Verified Review"}
        </h3>
        {existingReview && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        )}
      </div>

      <div className="mt-3">
        <label className="block text-xs font-medium text-slate-700">
          Rating
        </label>
        <div className="mt-1 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-0.5"
            >
              <Star
                className={`h-5 w-5 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <label
          htmlFor="review-comment"
          className="block text-xs font-medium text-slate-700"
        >
          Comment
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this product..."
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
      </div>

      {feedback && (
        <p
          role="alert"
          className={`mt-2 text-xs font-medium ${
            feedback.type === "success" ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {feedback.text}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {isPending
          ? "Saving..."
          : existingReview
          ? "Update Review"
          : "Submit Review"}
      </button>
    </form>
  );
}
