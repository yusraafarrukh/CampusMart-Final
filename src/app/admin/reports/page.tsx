import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getAdminReports } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Platform Reports",
};

export default async function AdminReportsPage() {
  await requireRole(["ADMIN"], "/admin/reports");
  const reports = await getAdminReports();

  const totalOrders = reports.ordersByStatus.reduce(
    (sum, row) => sum + row._count._all,
    0,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Platform Reports
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Live aggregate breakdowns computed directly from PostgreSQL via Prisma groupBy queries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Orders by status</h2>
          <div className="space-y-3">
            {reports.ordersByStatus.map((row) => {
              const pct = totalOrders > 0 ? Math.round((row._count._all / totalOrders) * 100) : 0;
              return (
                <div key={row.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">
                      {getOrderStatusLabel(row.status)}
                    </span>
                    <span className="text-xs text-slate-600">
                      <strong>{row._count._all.toLocaleString()}</strong> ({pct}%) ·{" "}
                      {formatPriceCents(row._sum.totalCents ?? 0)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Vendor & Listing Statuses */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Vendors by status</h2>
            <div className="grid grid-cols-3 gap-3">
              {reports.vendorsByStatus.map((v) => (
                <div key={v.status} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
                  <p className="text-xl font-extrabold text-slate-900">{v._count._all}</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5">{v.status}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">Listings by status</h2>
            <div className="grid grid-cols-3 gap-3">
              {reports.productsByStatus.map((p) => (
                <div key={p.status} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
                  <p className="text-xl font-extrabold text-slate-900">{p._count._all.toLocaleString()}</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5">{p.status}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Platform Orders */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Recent order activity</h2>
        </div>
        <table className="w-full text-left text-sm min-w-[600px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Order ID</th>
              <th className="px-4 py-3 font-semibold">Buyer</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-5 py-3 font-semibold">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.recentOrders.map((o) => (
              <tr key={o.id}>
                <td className="px-5 py-3 font-mono text-xs text-slate-600">#{o.id.slice(-10)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{o.buyer.name}</p>
                  <p className="text-xs text-slate-500">{o.buyer.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={getOrderStatusBadgeVariant(o.status)}>
                    {getOrderStatusLabel(o.status)}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-bold text-slate-900">
                  {formatPriceCents(o.totalCents)}
                </td>
                <td className="px-5 py-3 text-xs text-slate-500">
                  {formatDateTime(o.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
