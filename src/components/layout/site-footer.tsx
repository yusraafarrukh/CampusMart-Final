import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-teal-500 text-white">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-extrabold text-slate-900">
                Campus<span className="text-indigo-600">Mart</span>
              </span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed">
              The verified multi-vendor university marketplace for textbooks, tech, society merch, and campus services.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/products" className="hover:text-indigo-600 transition-colors">
                  All products
                </Link>
              </li>
              <li>
                <Link href="/categories/books" className="hover:text-indigo-600 transition-colors">
                  Books &amp; Textbooks
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics" className="hover:text-indigo-600 transition-colors">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/vendors" className="hover:text-indigo-600 transition-colors">
                  Vendor directory
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Help &amp; Policies
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/help" className="hover:text-indigo-600 transition-colors">
                  Help centre
                </Link>
              </li>
              <li>
                <Link href="/help/orders/how-reservations-work" className="hover:text-indigo-600 transition-colors">
                  How reservations work
                </Link>
              </li>
              <li>
                <Link href="/help/orders/refunds" className="hover:text-indigo-600 transition-colors">
                  Refunds &amp; cancellations
                </Link>
              </li>
              <li>
                <Link href="/help/safety/campus-pickup-safety" className="hover:text-indigo-600 transition-colors">
                  Campus pickup safety
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Account &amp; Selling
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/account" className="hover:text-indigo-600 transition-colors">
                  Buyer account
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-indigo-600 transition-colors">
                  My reservations
                </Link>
              </li>
              <li>
                <Link href="/vendor/dashboard" className="hover:text-indigo-600 transition-colors">
                  Vendor dashboard
                </Link>
              </li>
              <li>
                <Link href="/help/vendors/becoming-a-vendor" className="hover:text-indigo-600 transition-colors">
                  Start selling
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CampusMart — CSC337 Advanced Web Technologies Lab Terminal.</p>
          <div className="flex items-center gap-4">
            <Link href="/api/health" className="hover:text-indigo-600">
              System health
            </Link>
            <Link href="/sitemap.xml" className="hover:text-indigo-600">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
