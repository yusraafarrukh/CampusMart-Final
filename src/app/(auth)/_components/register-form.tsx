"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, UserPlus } from "lucide-react";
import { registerAction, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function RegisterForm({
  defaultType = "BUYER",
  nextPath,
}: {
  defaultType?: "BUYER" | "VENDOR";
  nextPath?: string;
}) {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const [accountType, setAccountType] = useState<"BUYER" | "VENDOR">(defaultType);

  return (
    <form action={formAction} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}
      <input type="hidden" name="accountType" value={accountType} />

      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
        {(["BUYER", "VENDOR"] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setAccountType(type)}
            className={`h-9 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              accountType === type
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {type === "BUYER" ? "Student Buyer" : "Vendor / Seller"}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1">
          Full name
        </label>
        <input
          id="reg-name"
          name="name"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          placeholder="e.g. Aisha Khan"
          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-indigo-500"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1">
          Email address
        </label>
        <input
          id="reg-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="student@campusmart.edu"
          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-indigo-500"
        />
        {state.fieldErrors?.email && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1">
          Password
        </label>
        <input
          id="reg-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 chars with letters & numbers"
          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-indigo-500"
        />
        {state.fieldErrors?.password && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.password[0]}</p>
        )}
      </div>

      {accountType === "VENDOR" && (
        <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/60 p-4">
          <p className="text-xs font-semibold text-teal-800">Storefront details</p>
          <div>
            <label htmlFor="reg-store-name" className="block text-xs font-medium text-slate-700 mb-1">
              Store name
            </label>
            <input
              id="reg-store-name"
              name="storeName"
              type="text"
              required
              minLength={2}
              placeholder="e.g. Robotics Society Supply"
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-500"
            />
            {state.fieldErrors?.storeName && (
              <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.storeName[0]}</p>
            )}
          </div>
          <div>
            <label htmlFor="reg-store-desc" className="block text-xs font-medium text-slate-700 mb-1">
              Short description
            </label>
            <textarea
              id="reg-store-desc"
              name="storeDescription"
              rows={2}
              placeholder="What do you sell on campus?"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500"
            />
          </div>
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 shadow-sm transition-colors cursor-pointer"
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-slate-600 pt-2">
        Already have an account?{" "}
        <Link
          href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
