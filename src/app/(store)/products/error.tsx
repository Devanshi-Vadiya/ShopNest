"use client";

export default function ProductsError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center">
      <h2 className="text-lg font-semibold text-rose-900">
        Something went wrong loading products
      </h2>
      <p className="mt-1 text-sm text-rose-700">
        Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md bg-rose-900 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800"
      >
        Try Again
      </button>
    </div>
  );
}
