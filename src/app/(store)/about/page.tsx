export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">About ShopNest</h1>
      <p className="mt-4 leading-relaxed text-slate-600">
        ShopNest is a full-stack e-commerce web application built with the
        Next.js App Router, TypeScript, Tailwind CSS, MongoDB, Mongoose, Auth.js,
        and Zustand.
      </p>
      <p className="mt-4 leading-relaxed text-slate-600">
        It supports guest cart persistence, automatic cart merging on login,
        Cash on Delivery checkout, a strict order status workflow with stock
        management, verified-buyer reviews, and an admin dashboard with a
        revenue ledger.
      </p>
    </div>
  );
}
