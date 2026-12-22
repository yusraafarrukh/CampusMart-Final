import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeNextPath } from "@/lib/format";
import { LoginForm } from "../_components/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your CampusMart buyer, vendor, or admin account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext = next ? sanitizeNextPath(next, "/account") : undefined;

  const user = await getCurrentUser();
  if (user) {
    redirect(safeNext ?? (user.role === "ADMIN" ? "/admin" : user.role === "VENDOR" ? "/vendor/dashboard" : "/account"));
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Welcome back</h1>
        <p className="text-sm text-slate-600">
          {safeNext
            ? "Sign in to continue where you left off."
            : "Sign in to manage your reservations, wishlist, or storefront."}
        </p>
      </div>

      <LoginForm nextPath={safeNext} />
    </div>
  );
}
