import type { Metadata } from "next";
import Link from "next/link";
import { DollarSign, MessageSquare, Package, ShieldAlert, Store, Users } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries/private";
import { formatDate, formatPriceCents, getProductStatusLabel } from "@/lib/format";
import { Badge, getProductStatusBadgeVariant } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import {
  Card,
  CardHeader,
} from "@/components/ui/card";
import {
  Table,
  tableHeadClass,
  tableHeaderCellClass,
  tableRowClass,
  tableCellClass,
} from "@/components/ui/table";
import {
  DeleteReviewButton,
  ProductModerationButton,
} from "./_components/moderation-buttons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Overview",
};

export default async function AdminPage() {
  await requireRole(["ADMIN"], "/admin");
  const overview = await getAdminOverview();

  const stats = [
    { label: "Total users", value: overview.totalUsers.toLocaleString(), icon: <Users className="h-5 w-5" aria-hidden="true" /> },
    { label: "Approved vendors", value: `${overview.approvedVendors}/${overview.totalVendors}`, icon: <Store className="h-5 w-5" aria-hidden="true" /> },
    { label: "Pending approvals", value: overview.pendingVendors, icon: <ShieldAlert className="h-5 w-5" aria-hidden="true" /> },
    { label: "Published products", value: overview.publishedProducts.toLocaleString(), icon: <Package className="h-5 w-5" aria-hidden="true" /> },
    { label: "Confirmed GMV", value: formatPriceCents(overview.gmvCents), icon: <DollarSign className="h-5 w-5" aria-hidden="true" /> },
    { label: "Reviews posted", value: overview.totalReviews.toLocaleString(), icon: <MessageSquare className="h-5 w-5" aria-hidden="true" /> },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Platform Administration
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Moderate vendors, listings, and reviews across CampusMart.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      {/* Recent Listings Moderation */}
      <Card className="overflow-visible">
        <CardHeader
          title="Recent listings moderation"
          actions={
            <Link
              href="/admin/vendors"
              className="inline-flex min-h-[32px] items-center rounded-control px-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              Manage vendors →
            </Link>
          }
        />
        <Table
          caption="Recent product listings with vendor, price, moderation status, and actions"
          minWidth="46rem"
          className="rounded-none border-0 shadow-none"
        >
          <thead className={tableHeadClass}>
            <tr>
              <th className={tableHeaderCellClass}>Listing</th>
              <th className={tableHeaderCellClass}>Vendor</th>
              <th className={tableHeaderCellClass}>Price</th>
              <th className={tableHeaderCellClass}>Status</th>
              <th className={`${tableHeaderCellClass} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {overview.recentProducts.map((p) => (
              <tr key={p.id} className={tableRowClass}>
                <td className={tableCellClass}>
                  <Link
                    href={`/products/${p.id}`}
                    className="line-clamp-1 font-semibold text-ink transition-colors hover:text-brand-700"
                  >
                    {p.title}
                  </Link>
                  <p className="text-xs text-ink-subtle">{p.category.name}</p>
                </td>
                <td className={`${tableCellClass} text-ink-muted`}>{p.vendor.name}</td>
                <td className={`${tableCellClass} font-bold text-ink`}>
                  {formatPriceCents(p.priceCents)}
                </td>
                <td className={tableCellClass}>
                  <Badge variant={getProductStatusBadgeVariant(p.status)}>
                    {getProductStatusLabel(p.status)}
                  </Badge>
                </td>
                <td className={`${tableCellClass} text-right`}>
                  <ProductModerationButton productId={p.id} currentStatus={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      {/* Recent Reviews Moderation */}
      <Card>
        <CardHeader title="Recent reviews moderation" />
        <div className="divide-y divide-subtle">
          {overview.recentReviews.map((review) => (
            <div
              key={review.id}
              className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-subtle">
                  <strong className="text-ink">{review.user.name}</strong> rated{" "}
                  <Link
                    href={`/products/${review.product.id}`}
                    className="text-brand-600 hover:underline"
                  >
                    {review.product.title}
                  </Link>{" "}
                  · {review.rating}/5 · {formatDate(review.createdAt)}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{review.body}</p>
              </div>
              <DeleteReviewButton reviewId={review.id} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
