import Link from "next/link";
import { SearchX } from "lucide-react";

export default function VendorNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
      <SearchX className="h-8 w-8 mx-auto text-slate-400" aria-hidden="true" />
      <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
      <p className="text-sm text-slate-600">
        The vendor page you requested does not exist in your storefront tools.
      </p>
      <Link
        href="/vendor/dashboard"
        className="inline-flex h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Back to vendor dashboard
      </Link>
    </div>
  );
}
