import Link from "next/link";
import { PackageX } from "lucide-react";

export default function ProductNotFound() {
  return (
    <div className="max-w-md mx-auto my-12 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
        <PackageX className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Listing unavailable</h1>
      <p className="mt-2 text-sm text-slate-600">
        This product may have been removed by the vendor, suspended by moderation, or the link may be incorrect.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          href="/products"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse catalogue
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
