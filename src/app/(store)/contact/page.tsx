export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="mt-4 text-slate-600">
        Have questions about an order, delivery, or return? Reach out to our
        support team.
      </p>
      <div className="mt-6 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
        <p>
          <span className="font-semibold">Email:</span> support@shopnest.example
        </p>
        <p>
          <span className="font-semibold">Hours:</span> Monday – Saturday, 9:00 AM – 6:00 PM IST
        </p>
        <p>
          <span className="font-semibold">Address:</span> ShopNest Store,
          Gujarat, India
        </p>
      </div>
    </div>
  );
}
