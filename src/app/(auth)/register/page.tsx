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
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Join CampusMart</h1>
        <p className="text-sm text-slate-600">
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
