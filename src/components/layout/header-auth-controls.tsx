"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ShieldCheck, Store, User } from "lucide-react";
import { logoutAction } from "@/actions/auth";

interface HeaderUser {
  name: string;
  role: "BUYER" | "VENDOR" | "ADMIN";
}

/**
 * Client-side header session controls so public pages (/, /vendors, /help, /categories)
 * stay genuinely SSG/ISR instead of opting into dynamic rendering via cookies().
 */
export function HeaderAuthControls() {
  const pathname = usePathname();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { authenticated?: boolean; user?: HeaderUser | null } | null) => {
        if (!active) return;
        setUser(json?.authenticated ? json.user ?? null : null);
        setLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  if (!loaded) {
    return (
      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/login"
          className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 shadow-sm transition-colors"
        >
          Register
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/login"
          className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 shadow-sm transition-colors"
        >
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">Admin</span>
        </Link>
      )}
      {(user.role === "VENDOR" || user.role === "ADMIN") && (
        <Link
          href="/vendor/dashboard"
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 transition-colors"
        >
          <Store className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">Vendor</span>
        </Link>
      )}
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <User className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden md:inline max-w-[100px] truncate">{user.name}</span>
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          title="Sign out"
          aria-label="Sign out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
