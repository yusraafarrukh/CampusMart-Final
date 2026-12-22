import type { Metadata } from "next";
import Link from "next/link";
import { DollarSign, MessageSquare, Package, ShieldAlert, Store, Users } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries/private";
import { formatDate, formatPriceCents, getProductStatusLabel } from "@/lib/format";
import { Badge, getProductStatusBadgeVariant } from "@/components/ui/badge";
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
    { label: "Total users", value: overview.totalUsers.toLocaleString(), icon: Users },
    { label: "Approved vendors", value: `${overview.approvedVendors}/${overview.totalVendors}`, icon: Store },
    { label: "Pending approvals", value: overview.pendingVendors, icon: ShieldAlert },
    { label: "Published products", value: overview.publishedProducts.toLocaleString(), icon: Package },
    { label: "Confirmed GMV", value: formatPriceCents(overview.gmvCents), icon: DollarSign },
    { label: "Reviews posted", value: overview.totalReviews.toLocaleString(), icon: MessageSquare },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Platform Administration
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Moderate vendors, listings, and reviews across CampusMart.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <s.icon className="h-5 w-5 text-indigo-600 mb-3" aria-hidden="true" />
            <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Listings Moderation */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent listings moderation</h2>
          <Link href="/admin/vendors" className="text-xs font-semibold text-indigo-600 hover:underline">
            Manage vendors →
          </Link>
        </div>
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Listing</th>
              <th className="px-4 py-3 font-semibold">Vendor</th>
              <th className="px-4 py-3 font-semibold">Price</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {overview.recentProducts.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3">
                  <Link href={`/products/${p.id}`} className="font-semibold text-slate-900 hover:text-indigo-700 line-clamp-1">
                    {p.title}
                  </Link>
                  <p className="text-xs text-slate-500">{p.category.name}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.vendor.name}</td>
                <td className="px-4 py-3 font-bold text-slate-900">
                  {formatPriceCents(p.priceCents)}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={getProductStatusBadgeVariant(p.status)}>
                    {getProductStatusLabel(p.status)}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-right">
                  <ProductModerationButton
                    productId={p.id}
                    currentStatus={p.status}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Recent Reviews Moderation */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Recent reviews moderation</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {overview.recentReviews.map((review) => (
            <div key={review.id} className="px-6 py-4 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500">
                  <strong className="text-slate-800">{review.user.name}</strong> rated{" "}
                  <Link href={`/products/${review.product.id}`} className="text-indigo-600 hover:underline">
                    {review.product.title}
                  </Link>{" "}
                  · {review.rating}/5 · {formatDate(review.createdAt)}
                </p>
                <p className="text-sm text-slate-700 mt-1">{review.body}</p>
              </div>
              <DeleteReviewButton reviewId={review.id} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
