"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("account_segment_error", error.message);
  }, [error]);

  return (
    <div className="space-y-4 rounded-panel border border-danger-200 bg-surface p-6 shadow-card">
      <div className="flex items-center gap-2 text-danger-700">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h1 className="text-lg font-bold">
          Something went wrong in your account area
        </h1>
      </div>
      <p className="text-sm text-ink-muted">
        We could not load this page. Your data is safe — try again, or head back to your
        dashboard.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-control bg-brand-600 px-5 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
        <Link
          href="/account"
          className="inline-flex h-11 items-center rounded-control border border-subtle-strong bg-surface px-5 text-sm font-semibold text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
