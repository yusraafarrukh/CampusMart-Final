"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { registerAction, type AuthActionState } from "@/actions/auth";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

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

      <div className="grid grid-cols-2 gap-2 rounded-control border border-subtle bg-surface-muted p-1">
        {(["BUYER", "VENDOR"] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setAccountType(type)}
            aria-pressed={accountType === type}
            className={`h-11 cursor-pointer rounded-control text-xs font-semibold transition-colors ${
              accountType === type
                ? "bg-surface text-brand-700 shadow-card"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {type === "BUYER" ? "Student Buyer" : "Vendor / Seller"}
          </button>
        ))}
      </div>

      <Input
        id="reg-name"
        name="name"
        type="text"
        required
        minLength={2}
        autoComplete="name"
        placeholder="e.g. Aisha Khan"
        label="Full name"
        error={state.fieldErrors?.name?.[0]}
      />

      <Input
        id="reg-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="student@campusmart.edu"
        label="Email address"
        error={state.fieldErrors?.email?.[0]}
      />

      <Input
        id="reg-password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="At least 8 chars with letters & numbers"
        label="Password"
        hint="Use at least 8 characters including a letter and a number."
        error={state.fieldErrors?.password?.[0]}
      />

      {accountType === "VENDOR" && (
        <div className="space-y-3 rounded-control border border-accent-200 bg-accent-50/60 p-4">
          <p className="text-xs font-semibold text-accent-800">Storefront details</p>
          <Input
            id="reg-store-name"
            name="storeName"
            type="text"
            required
            minLength={2}
            placeholder="e.g. Robotics Society Supply"
            label="Store name"
            labelClassName="text-xs"
            error={state.fieldErrors?.storeName?.[0]}
          />
          <Textarea
            id="reg-store-desc"
            name="storeDescription"
            rows={2}
            placeholder="What do you sell on campus?"
            label="Short description"
            labelClassName="text-xs"
          />
        </div>
      )}

      {state.error && (
        <Alert variant="danger" title="Registration failed">
          {state.error}
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Creating account..." : "Create account"}
      </Button>

      <p className="pt-2 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link
          href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
          className="font-semibold text-brand-600 transition-colors hover:text-brand-800"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
