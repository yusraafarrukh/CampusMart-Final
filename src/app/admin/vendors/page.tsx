import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getAdminVendors } from "@/lib/queries/private";
import { formatDate, getVendorStatusLabel } from "@/lib/format";
import { Badge, getVendorStatusBadgeVariant } from "@/components/ui/badge";
import {
  Table,
  tableHeadClass,
  tableHeaderCellClass,
  tableRowClass,
  tableCellClass,
} from "@/components/ui/table";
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
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Vendor Management ({vendors.length})
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Approve pending campus shops or suspend non-compliant storefronts. Changes invalidate
          public caches immediately.
        </p>
      </div>

      <Table
        caption="Vendor storefronts with owner, listing counts, status, join date, and moderation actions"
        minWidth="52rem"
      >
        <thead className={tableHeadClass}>
          <tr>
            <th className={tableHeaderCellClass}>Storefront</th>
            <th className={tableHeaderCellClass}>Owner</th>
            <th className={tableHeaderCellClass}>Listings</th>
            <th className={tableHeaderCellClass}>Status</th>
            <th className={tableHeaderCellClass}>Joined</th>
            <th className={`${tableHeaderCellClass} text-right`}>Moderation</th>
          </tr>
        </thead>
        <tbody>
          {vendors.map((v) => (
            <tr key={v.id} className={tableRowClass}>
              <td className={tableCellClass}>
                <Link
                  href={`/vendors/${v.slug}`}
                  className="font-semibold text-ink transition-colors hover:text-brand-700"
                >
                  {v.name}
                </Link>
                <p className="font-mono text-xs text-ink-subtle">/s/{v.slug}</p>
              </td>
              <td className={tableCellClass}>
                <p className="text-ink">{v.owner.name}</p>
                <p className="text-xs text-ink-subtle">{v.owner.email}</p>
              </td>
              <td className={`${tableCellClass} font-semibold text-ink`}>
                {v._count.products}
              </td>
              <td className={tableCellClass}>
                <Badge variant={getVendorStatusBadgeVariant(v.status)}>
                  {getVendorStatusLabel(v.status)}
                </Badge>
              </td>
              <td className={`${tableCellClass} text-xs text-ink-subtle`}>
                {formatDate(v.createdAt)}
              </td>
              <td className={tableCellClass}>
                <VendorModerationButtons vendorId={v.id} currentStatus={v.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
