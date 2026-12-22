import { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { NavLinks } from "./nav-links";
import { SearchBar } from "./search-bar";
import { HeaderAuthControls } from "./header-auth-controls";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const PRIMARY_NAV = [
  { href: "/products", label: "Products", matchPrefix: true },
  { href: "/categories/books", label: "Categories", matchPrefix: false },
  { href: "/vendors", label: "Vendors", matchPrefix: true },
  { href: "/help", label: "Help", matchPrefix: true },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2"
            aria-label="CampusMart home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-control bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-card transition-shadow group-hover:shadow-raised">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-extrabold tracking-tight text-ink">
              Campus<span className="text-brand-600">Mart</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <NavLinks items={PRIMARY_NAV} className="hidden lg:flex" />

          {/* Search bar */}
          <div className="mx-2 hidden max-w-md flex-1 sm:block">
            <Suspense
              fallback={
                <div className="h-11 w-full rounded-control border border-subtle bg-surface-muted" />
              }
            >
              <SearchBar />
            </Suspense>
          </div>

          {/* Auth / role controls (client-hydrated so public pages stay SSG/ISR) */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <HeaderAuthControls />
          </div>
        </div>

        {/* Mobile search + nav */}
        <div className="space-y-2 pb-3 sm:hidden">
          <Suspense fallback={<div className="h-11 w-full rounded-control bg-surface-muted" />}>
            <SearchBar />
          </Suspense>
          <NavLinks items={PRIMARY_NAV} className="overflow-x-auto pb-1 [scrollbar-width:none]" />
        </div>
      </div>
    </header>
  );
}
