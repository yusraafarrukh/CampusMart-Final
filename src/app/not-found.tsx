import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-panel border border-subtle bg-surface p-8 text-center shadow-raised">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-600">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mb-2 text-xs font-semibold tracking-wider text-brand-600 uppercase">
          Error 404
        </p>
        <h1 className="mb-2 text-2xl font-bold text-ink">Page not found</h1>
        <p className="mb-6 text-sm text-ink-muted">
          The page or resource you requested could not be found or you do not have permission to
          view it.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white shadow-card transition-colors hover:bg-brand-700"
          >
            Go home
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink"
          >
            Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
