import type { Metadata } from "next";
import Link from "next/link";
import { Store, Package } from "lucide-react";
import { getPublicVendors } from "@/lib/queries/marketplace";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Vendor Directory",
  description:
    "Browse verified student societies, campus shops, and independent sellers on CampusMart.",
};

export default async function VendorsPage() {
  const vendors = await getPublicVendors();

  return (
    <div className="space-y-8">
      <div className="border-b border-subtle pb-5">
        <h1 className="text-3xl font-extrabold text-ink">Campus Vendors</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {vendors.length} approved student societies, small shops, and verified sellers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {vendors.map((vendor) => (
          <Link
            key={vendor.id}
            href={`/vendors/${vendor.slug}`}
            className="group flex flex-col rounded-card border border-subtle bg-surface p-6 shadow-card transition-all hover:border-brand-300 hover:shadow-raised"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-gradient-to-br from-brand-600 to-accent-500 text-base font-extrabold text-white shadow-card">
                {vendor.name.slice(0, 2).toUpperCase()}
              </div>
              <Badge variant="success">Verified</Badge>
            </div>

            <h2 className="text-lg font-bold text-ink transition-colors group-hover:text-brand-700">
              {vendor.name}
            </h2>
            <p className="mt-1.5 line-clamp-3 flex-1 text-sm text-ink-muted">
              {vendor.description}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-subtle pt-4 text-xs text-ink-subtle">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
                <Package className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                {vendor._count.products} active listings
              </span>
              <span className="font-semibold text-brand-600 transition-transform group-hover:translate-x-0.5">
                Storefront →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-brand-200 bg-brand-50 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-brand-600 text-white shadow-card">
            <Store className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-ink">
              Run a student society or dorm shop?
            </p>
            <p className="text-xs text-ink-muted">
              Register a vendor account and get a short link at /s/your-store.
            </p>
          </div>
        </div>
        <Link
          href="/register?type=vendor"
          className="inline-flex h-11 shrink-0 items-center rounded-control bg-brand-600 px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
        >
          Open storefront
        </Link>
      </div>
    </div>
  );
}
