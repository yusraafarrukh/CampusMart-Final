"use client";

import { useActionState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { loginAction, type AuthActionState } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

const initialState: AuthActionState = {};

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      <Input
        id="login-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@campusmart.edu"
        label="University email"
        error={state.fieldErrors?.email?.[0]}
      />

      <Input
        id="login-password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        placeholder="Enter your password"
        label="Password"
        error={state.fieldErrors?.password?.[0]}
      />

      {state.error && (
        <Alert variant="danger" title="Sign in failed">
          {state.error}
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        <LogIn className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Signing in..." : "Sign in"}
      </Button>

      <p className="pt-2 text-center text-sm text-ink-muted">
        New to CampusMart?{" "}
        <Link
          href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"}
          className="font-semibold text-brand-600 transition-colors hover:text-brand-800"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
