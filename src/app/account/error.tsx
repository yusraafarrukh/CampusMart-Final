"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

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
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-4">
      <div className="flex items-center gap-2 text-rose-800">
        <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h1 className="text-lg font-bold">Something went wrong in your account area</h1>
      </div>
      <p className="text-sm text-rose-700">
        We could not load this page. Your data is safe — try again, or head back to your dashboard.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="h-11 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          Try again
        </button>
        <a
          href="/account"
          className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to dashboard
        </a>
      </div>
    </div>
  );
}
