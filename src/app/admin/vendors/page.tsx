import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getAdminVendors } from "@/lib/queries/private";
import { formatDate, getVendorStatusLabel } from "@/lib/format";
import { Badge, getVendorStatusBadgeVariant } from "@/components/ui/badge";
import { VendorModerationButtons } from "../_components/moderation-buttons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vendor Moderation",
};

export default async function AdminVendorsPage() {
  await requireRole(["ADMIN"], "/admin/vendors");
  const vendors = await getAdminVendors();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Vendor Management ({vendors.length})
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Approve pending campus shops or suspend non-compliant storefronts. Changes invalidate public caches immediately.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[720px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Storefront</th>
              <th className="px-4 py-3.5 font-semibold">Owner</th>
              <th className="px-4 py-3.5 font-semibold">Listings</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-4 py-3.5 font-semibold">Joined</th>
              <th className="px-5 py-3.5 font-semibold text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendors.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <Link
                    href={`/vendors/${v.slug}`}
                    className="font-semibold text-slate-900 hover:text-indigo-700"
                  >
                    {v.name}
                  </Link>
                  <p className="text-xs font-mono text-slate-500">/s/{v.slug}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="text-slate-800">{v.owner.name}</p>
                  <p className="text-xs text-slate-500">{v.owner.email}</p>
                </td>
                <td className="px-4 py-3.5 font-semibold text-slate-900">
                  {v._count.products}
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={getVendorStatusBadgeVariant(v.status)}>
                    {getVendorStatusLabel(v.status)}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-500">
                  {formatDate(v.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <VendorModerationButtons
                    vendorId={v.id}
                    currentStatus={v.status}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
