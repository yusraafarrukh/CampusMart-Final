import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PaginationLink {
  href: string;
  label: string;
}

/**
 * Server-rendered pagination bar with 44px targets. Accepts prebuilt hrefs
 * so keyset cursor and numbered-page modes stay identical to the caller logic.
 */
export function Pagination({
  page,
  totalPages,
  previous,
  next,
  resetToFirst,
  summaryLabel,
}: {
  page: number;
  totalPages: number;
  previous?: PaginationLink;
  next?: PaginationLink;
  resetToFirst?: PaginationLink;
  summaryLabel?: string;
}) {
  return (
    <nav
      aria-label="Catalogue pagination"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-6"
    >
      <p className="text-xs text-ink-muted">
        {summaryLabel ?? (
          <>
            Page <span className="font-semibold text-ink">{page}</span> of{" "}
            <span className="font-semibold text-ink">{totalPages}</span>
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {previous && (
          <Link
            href={previous.href}
            rel="prev"
            className="inline-flex h-11 items-center gap-1.5 rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {previous.label}
          </Link>
        )}
        {resetToFirst && (
          <Link
            href={resetToFirst.href}
            className="inline-flex h-11 items-center rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            {resetToFirst.label}
          </Link>
        )}
        {next && (
          <Link
            href={next.href}
            rel="next"
            className="inline-flex h-11 items-center gap-1.5 rounded-control bg-brand-600 px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
          >
            {next.label}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </nav>
  );
}
