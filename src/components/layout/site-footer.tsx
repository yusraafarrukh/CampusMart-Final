import Link from "next/link";
import { ShoppingBag } from "lucide-react";

const FOOTER_SECTIONS = [
  {
    heading: "Marketplace",
    links: [
      { href: "/products", label: "All products" },
      { href: "/categories/books", label: "Books & Textbooks" },
      { href: "/categories/electronics", label: "Electronics" },
      { href: "/vendors", label: "Vendor directory" },
    ],
  },
  {
    heading: "Help & Policies",
    links: [
      { href: "/help", label: "Help centre" },
      { href: "/help/orders/how-reservations-work", label: "How reservations work" },
      { href: "/help/orders/refunds", label: "Refunds & cancellations" },
      { href: "/help/safety/campus-pickup-safety", label: "Campus pickup safety" },
    ],
  },
  {
    heading: "Account & Selling",
    links: [
      { href: "/account", label: "Buyer account" },
      { href: "/account/orders", label: "My reservations" },
      { href: "/vendor/dashboard", label: "Vendor dashboard" },
      { href: "/help/vendors/becoming-a-vendor", label: "Start selling" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-subtle bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2" aria-label="CampusMart home">
              <span className="flex h-10 w-10 items-center justify-center rounded-control bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-card">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-extrabold text-ink">
                Campus<span className="text-brand-600">Mart</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-ink-muted">
              The verified multi-vendor university marketplace for textbooks, tech, society merch,
              and campus services.
            </p>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.heading}>
              <h3 className="mb-3 text-xs font-semibold tracking-wider text-ink uppercase">
                {section.heading}
              </h3>
              <ul className="space-y-2.5 text-sm text-ink-muted">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[32px] items-center transition-colors hover:text-brand-600"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-subtle pt-6 text-xs text-ink-subtle sm:flex-row">
          <p>
            © {new Date().getFullYear()} CampusMart — CSC337 Advanced Web Technologies Lab
            Terminal.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/api/health" className="transition-colors hover:text-brand-600">
              System health
            </Link>
            <Link href="/sitemap.xml" className="transition-colors hover:text-brand-600">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
