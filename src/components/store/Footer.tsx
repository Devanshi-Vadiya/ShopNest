import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">ShopNest</h3>
            <p className="mt-2 text-sm text-slate-600">
              A full-stack Next.js e-commerce store built for the CodingGita
              Semester 3 curriculum.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Shop</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link href="/products" className="hover:text-slate-900">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-slate-900">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-slate-900">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-slate-900">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Information
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link href="/about" className="hover:text-slate-900">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-slate-900">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-slate-900">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} ShopNest. Cash on Delivery
          supported across India.
        </div>
      </div>
    </footer>
  );
}
