"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteReviewAction } from "@/actions/review.actions";

export function DeleteReviewButton({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm("Delete this review?")) return;
    startTransition(async () => {
      await deleteReviewAction(reviewId);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="font-medium text-rose-600 hover:underline disabled:opacity-50"
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}
