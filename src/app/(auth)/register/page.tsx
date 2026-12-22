import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeNextPath } from "@/lib/format";
import { RegisterForm } from "../_components/register-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create account",
  description: "Register as a CampusMart student buyer or campus vendor.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; next?: string }>;
}) {
  const { type, next } = await searchParams;
  const safeNext = next ? sanitizeNextPath(next, "/account") : undefined;
  const user = await getCurrentUser();
  if (user) redirect("/account");

  return (
    <div className="w-full max-w-md space-y-6 rounded-panel border border-subtle bg-surface p-7 shadow-raised sm:p-9">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold text-ink">Join CampusMart</h1>
        <p className="text-sm text-ink-muted">
          Reserve campus deals or open your own verified student shop.
        </p>
      </div>

      <RegisterForm
        defaultType={type?.toLowerCase() === "vendor" ? "VENDOR" : "BUYER"}
        nextPath={safeNext}
      />
    </div>
  );
}
