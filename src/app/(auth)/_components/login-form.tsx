"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, LogIn } from "lucide-react";
import { loginAction, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1">
          University email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@campusmart.edu"
          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-indigo-500"
        />
        {state.fieldErrors?.email && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-indigo-500"
        />
        {state.fieldErrors?.password && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.password[0]}</p>
        )}
      </div>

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
        <LogIn className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-center text-sm text-slate-600 pt-2">
        New to CampusMart?{" "}
        <Link
          href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"}
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
