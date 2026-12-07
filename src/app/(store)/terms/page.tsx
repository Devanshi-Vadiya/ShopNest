export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Terms &amp; Conditions
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
        <p>
          1. <strong>Payment Method:</strong> All orders on ShopNest are
          placed using Cash on Delivery (COD). Payment is collected upon
          delivery.
        </p>
        <p>
          2. <strong>Cancellations:</strong> Orders can be cancelled by the
          customer while in Pending or Confirmed status. Once shipped, orders
          cannot be cancelled.
        </p>
        <p>
          3. <strong>Returns:</strong> Customers may request a return within 7
          days of delivery. Approved returns restore stock and issue a refund
          entry.
        </p>
        <p>
          4. <strong>Reviews:</strong> Only customers with a delivered order for
          a product can submit a verified review.
        </p>
      </div>
    </div>
  );
}
