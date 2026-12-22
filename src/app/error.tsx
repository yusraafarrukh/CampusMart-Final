"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Segment error boundary caught:", error.message, error.digest);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-panel border border-danger-200 bg-surface p-8 text-center shadow-raised">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-control bg-danger-50 text-danger-600">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-ink">Something went wrong</h2>
        <p className="mb-6 text-sm text-ink-muted">
          We ran into an unexpected error loading this section. You can retry safely below.
        </p>
        {error.digest && (
          <p className="mb-5 font-mono text-xs text-ink-subtle">Ref: {error.digest}</p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-control bg-brand-600 px-4 text-sm font-medium text-white shadow-card transition-colors hover:bg-brand-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink"
          >
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
