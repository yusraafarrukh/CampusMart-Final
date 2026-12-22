"use client";

import { ThemeInitScript } from "@/components/theme/theme-init";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html
      lang="en"
      // The inline bootstrap re-applies the persisted palette on this standalone
      // document before paint; attributes may differ from SSR until hydration.
      suppressHydrationWarning
    >
      <body className="flex min-h-screen items-center justify-center bg-canvas p-6 font-sans text-ink">
        <ThemeInitScript />
        <div className="w-full max-w-md rounded-panel border border-danger-200 bg-surface p-8 text-center shadow-raised">
          <h1 className="mb-2 text-2xl font-bold">Application Error</h1>
          <p className="mb-6 text-sm text-ink-muted">
            CampusMart encountered a critical error while rendering the page.
          </p>
          {error.digest && (
            <p className="mb-4 font-mono text-xs text-ink-subtle">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-control bg-brand-600 px-5 text-sm font-medium text-white shadow-card transition-colors hover:bg-brand-700"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
