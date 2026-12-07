"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getAllowedTransitions, type TransitionRule } from "@/lib/order-status";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/types";

export function OrderActionButtons({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingRule, setPendingRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allowedRules = getAllowedTransitions(currentStatus, role, deliveredAt);

  if (allowedRules.length === 0) {
    return null;
  }

  const executeTransition = (rule: TransitionRule, noteText?: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction({
        orderId,
        nextStatus: rule.to,
        note: noteText,
      });

      if (res.success) {
        setPendingRule(null);
        setReason("");
        setFeedback({ type: "success", text: res.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  };

  const handleClickRule = (rule: TransitionRule) => {
    if (rule.requiresReason) {
      setPendingRule(rule);
      setReason("");
      setFeedback(null);
    } else {
      executeTransition(rule);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {allowedRules.map((rule) => {
          const isDestructive =
            rule.to === "CANCELLED" ||
            rule.to === "REJECTED" ||
            rule.to === "RETURN_REJECTED";
          return (
            <button
              key={rule.to}
              type="button"
              disabled={isPending}
              onClick={() => handleClickRule(rule)}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
                isDestructive
                  ? "border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {rule.label}
            </button>
          );
        })}
      </div>

      {pendingRule && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {pendingRule.label}
          </p>
          <label
            htmlFor="transition-reason"
            className="mt-2 block text-xs font-medium text-slate-700"
          >
            Reason (required)
          </label>
          <textarea
            id="transition-reason"
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter a short reason..."
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={isPending || reason.trim().length < 3}
              onClick={() => executeTransition(pendingRule, reason)}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isPending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setPendingRule(null);
                setReason("");
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <p
          role="alert"
          className={`text-sm font-medium ${
            feedback.type === "success" ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
