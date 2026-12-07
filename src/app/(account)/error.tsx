"use client";

export default function AccountError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center">
      <h2 className="text-lg font-semibold text-rose-900">
        Unable to load account data
      </h2>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md bg-rose-900 px-4 py-2 text-sm font-medium text-white"
      >
        Retry
      </button>
    </div>
  );
}
