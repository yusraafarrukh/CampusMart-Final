import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AreaSidebarLinks } from "@/components/layout/area-sidebar";
import { requireRole } from "@/lib/auth";
import { getVendorStatusLabel } from "@/lib/format";
import { Badge, getVendorStatusBadgeVariant } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const VENDOR_LINKS = [
  { href: "/vendor/dashboard", label: "Dashboard", exact: true },
  { href: "/vendor/products", label: "Products", exact: true },
  { href: "/vendor/products/new", label: "+ New Product", exact: true },
  { href: "/vendor/orders", label: "Incoming Orders" },
];

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(["VENDOR", "ADMIN"], "/vendor/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="shrink-0 space-y-4 lg:w-64">
            <div className="space-y-3 rounded-card border border-subtle bg-surface p-5 shadow-card">
              <div>
                <p className="text-xs font-semibold tracking-wider text-accent-600 uppercase">
                  Vendor Portal
                </p>
                <p className="mt-0.5 truncate font-bold text-ink">
                  {user.vendor?.name ?? "Storefront"}
                </p>
                <p className="truncate text-xs text-ink-subtle">{user.email}</p>
              </div>
              {user.vendor && (
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={getVendorStatusBadgeVariant(user.vendor.status)}>
                    {getVendorStatusLabel(user.vendor.status)}
                  </Badge>
                  <Link
                    href={`/vendors/${user.vendor.slug}`}
                    className="inline-flex min-h-[32px] items-center rounded-control px-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    View public store →
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-card border border-subtle bg-surface p-3 shadow-card">
              <AreaSidebarLinks items={VENDOR_LINKS} />
            </div>
          </aside>

          <main id="main-content" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
