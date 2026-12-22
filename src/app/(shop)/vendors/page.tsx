import type { Metadata } from "next";
import Link from "next/link";
import { Store, Package } from "lucide-react";
import { getPublicVendors } from "@/lib/queries/marketplace";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Vendor Directory",
  description: "Browse verified student societies, campus shops, and independent sellers on CampusMart.",
};

export default async function VendorsPage() {
  const vendors = await getPublicVendors();

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-3xl font-extrabold text-slate-900">Campus Vendors</h1>
        <p className="text-sm text-slate-600 mt-1">
          {vendors.length} approved student societies, small shops, and verified sellers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {vendors.map((vendor) => (
          <Link
            key={vendor.id}
            href={`/vendors/${vendor.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white font-extrabold text-base flex items-center justify-center shrink-0">
                {vendor.name.slice(0, 2).toUpperCase()}
              </div>
              <Badge variant="success">Verified</Badge>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
              {vendor.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 line-clamp-3 flex-1">
              {vendor.description}
            </p>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <Package className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                {vendor._count.products} active listings
              </span>
              <span className="font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                Storefront →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Store className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">Run a student society or dorm shop?</p>
            <p className="text-xs text-slate-600">Register a vendor account and get a short link at /s/your-store.</p>
          </div>
        </div>
        <Link
          href="/register?type=vendor"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 shrink-0"
        >
          Open storefront
        </Link>
      </div>
    </div>
  );
}
