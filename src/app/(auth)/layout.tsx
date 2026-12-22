import Link from "next/link";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-br from-surface-muted via-brand-50/40 to-accent-50/40">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2" aria-label="CampusMart home">
          <span className="flex h-10 w-10 items-center justify-center rounded-control bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-card">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-lg font-extrabold text-ink">
            Campus<span className="text-brand-600">Mart</span>
          </span>
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to store
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-8"
      >
        {children}
      </main>

      <footer className="py-5 text-center text-xs text-ink-subtle">
        CampusMart · Secure HTTP-only session authentication
      </footer>
    </div>
  );
}
