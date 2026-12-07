export default function ProductDetailLoading() {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-lg bg-slate-100" />
      <div className="space-y-4">
        <div className="h-8 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-12 w-full animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}
