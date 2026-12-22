"use client";

import { useActionState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { updateVendorProfileAction, type VendorActionState } from "@/actions/vendor";

const initialState: VendorActionState = {};

export function VendorProfileForm({
  initialName,
  initialDescription,
}: {
  initialName: string;
  initialDescription: string;
}) {
  const [state, formAction, isPending] = useActionState(
    updateVendorProfileAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="vendor-name" className="block text-xs font-medium text-slate-700 mb-1">
          Storefront name
        </label>
        <input
          id="vendor-name"
          name="name"
          type="text"
          defaultValue={initialName}
          required
          minLength={2}
          maxLength={80}
          className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="vendor-desc" className="block text-xs font-medium text-slate-700 mb-1">
          Description
        </label>
        <textarea
          id="vendor-desc"
          name="description"
          rows={3}
          defaultValue={initialDescription}
          required
          minLength={10}
          maxLength={1000}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500"
        />
      </div>

      {state.error && (
        <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p role="status" className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {state.message}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {isPending ? "Saving..." : "Update storefront"}
        </button>
      </div>
    </form>
  );
}
