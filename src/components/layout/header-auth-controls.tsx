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

  const anonymousLinks = (
    <div className="flex shrink-0 items-center gap-2">
      <Link
        href="/login"
        className="inline-flex min-h-[44px] items-center rounded-control px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className="inline-flex min-h-[44px] items-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white shadow-card transition-colors hover:bg-brand-700"
      >
        Register
      </Link>
    </div>
  );

  if (!loaded) {
    return (
      <div className="flex shrink-0 items-center gap-2" aria-busy="true" aria-label="Loading session controls">
        <div className="h-9 w-20 rounded-control cm-skeleton" />
        <div className="h-9 w-24 rounded-control cm-skeleton" />
      </div>
    );
  }

  if (!user) {
    return anonymousLinks;
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span className="hidden md:inline">Admin</span>
        </Link>
      )}
      {(user.role === "VENDOR" || user.role === "ADMIN") && (
        <Link
          href="/vendor/dashboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-accent-200 bg-accent-50 px-3 text-xs font-semibold text-accent-700 transition-colors hover:bg-accent-100"
        >
          <Store className="h-4 w-4" aria-hidden="true" />
          <span className="hidden md:inline">Vendor</span>
        </Link>
      )}
      <Link
        href="/account"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-subtle bg-surface px-3 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
      >
        <User className="h-4 w-4" aria-hidden="true" />
        <span className="hidden max-w-[110px] truncate md:inline">{user.name}</span>
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          title="Sign out"
          aria-label="Sign out"
          className="cm-tap inline-flex items-center justify-center rounded-control border border-subtle text-ink-subtle transition-colors hover:border-danger-200 hover:bg-danger-50 hover:text-danger-600"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
