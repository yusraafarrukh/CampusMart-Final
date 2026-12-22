import { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { NavLinks } from "./nav-links";
import { SearchBar } from "./search-bar";
import { HeaderAuthControls } from "./header-auth-controls";

const PRIMARY_NAV = [
  { href: "/products", label: "Products", matchPrefix: true },
  { href: "/categories/books", label: "Categories", matchPrefix: false },
  { href: "/vendors", label: "Vendors", matchPrefix: true },
  { href: "/help", label: "Help", matchPrefix: true },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 group"
            aria-label="CampusMart home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-sm group-hover:shadow transition-shadow">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-extrabold tracking-tight text-slate-900">
              Campus<span className="text-indigo-600">Mart</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <NavLinks items={PRIMARY_NAV} className="hidden lg:flex" />

          {/* Search bar */}
          <div className="hidden sm:block flex-1 max-w-md mx-2">
            <Suspense
              fallback={
                <div className="h-9 w-full rounded-lg bg-slate-100 border border-slate-200" />
              }
            >
              <SearchBar />
            </Suspense>
          </div>

          {/* Auth / role controls (client-hydrated so public pages stay SSG/ISR) */}
          <HeaderAuthControls />
        </div>

        {/* Mobile search + nav */}
        <div className="sm:hidden pb-3 space-y-2">
          <Suspense fallback={<div className="h-9 w-full rounded-lg bg-slate-100" />}>
            <SearchBar />
          </Suspense>
          <NavLinks items={PRIMARY_NAV} className="overflow-x-auto pb-0.5" />
        </div>
      </div>
    </header>
  );
}
