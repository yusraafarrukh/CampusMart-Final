"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold mb-2">Application Error</h1>
          <p className="text-sm text-slate-600 mb-6">
            CampusMart encountered a critical error while rendering the page.
          </p>
          {error.digest && (
            <p className="text-xs text-slate-400 font-mono mb-4">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
