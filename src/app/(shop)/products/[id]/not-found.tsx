import Link from "next/link";
import { PackageX } from "lucide-react";

export default function ProductNotFound() {
  return (
    <div className="mx-auto my-12 max-w-md rounded-panel border border-subtle bg-surface p-8 text-center shadow-raised">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-control bg-warning-50 text-warning-700">
        <PackageX className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-ink">Listing unavailable</h1>
      <p className="mt-2 text-sm text-ink-muted">
        This product may have been removed by the vendor, suspended by moderation, or the link may
        be incorrect.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="inline-flex h-11 items-center rounded-control bg-brand-600 px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
        >
          Browse catalogue
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
