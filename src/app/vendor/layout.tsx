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
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 shrink-0 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                  Vendor Portal
                </p>
                <p className="font-bold text-slate-900 mt-0.5 truncate">
                  {user.vendor?.name ?? "Storefront"}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
              {user.vendor && (
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={getVendorStatusBadgeVariant(user.vendor.status)}>
                    {getVendorStatusLabel(user.vendor.status)}
                  </Badge>
                  <Link
                    href={`/vendors/${user.vendor.slug}`}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    View public store →
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
              <AreaSidebarLinks items={VENDOR_LINKS} />
            </div>
          </aside>

          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
