import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getAdminReports } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  tableHeadClass,
  tableHeaderCellClass,
  tableRowClass,
  tableCellClass,
} from "@/components/ui/table";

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
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Platform Reports
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Live aggregate breakdowns computed directly from PostgreSQL via Prisma groupBy queries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Orders by Status */}
        <Card className="space-y-4 p-6">
          <h2 className="text-base font-bold text-ink">Orders by status</h2>
          <div className="space-y-3">
            {reports.ordersByStatus.map((row) => {
              const pct =
                totalOrders > 0 ? Math.round((row._count._all / totalOrders) * 100) : 0;
              return (
                <div key={row.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">
                      {getOrderStatusLabel(row.status)}
                    </span>
                    <span className="text-xs text-ink-muted">
                      <strong>{row._count._all.toLocaleString()}</strong> ({pct}%) ·{" "}
                      {formatPriceCents(row._sum.totalCents ?? 0)}
                    </span>
                  </div>
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
                    role="img"
                    aria-label={`${getOrderStatusLabel(row.status)}: ${row._count._all} orders, ${pct}%`}
                  >
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Vendor & Listing Statuses */}
        <Card className="space-y-6 p-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-ink">Vendors by status</h2>
            <div className="grid grid-cols-3 gap-3">
              {reports.vendorsByStatus.map((v) => (
                <div
                  key={v.status}
                  className="rounded-control border border-subtle bg-surface-muted p-3 text-center"
                >
                  <p className="text-xl font-extrabold text-ink">{v._count._all}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-ink-subtle">{v.status}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-subtle pt-5">
            <h2 className="text-base font-bold text-ink">Listings by status</h2>
            <div className="grid grid-cols-3 gap-3">
              {reports.productsByStatus.map((p) => (
                <div
                  key={p.status}
                  className="rounded-control border border-subtle bg-surface-muted p-3 text-center"
                >
                  <p className="text-xl font-extrabold text-ink">
                    {p._count._all.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-ink-subtle">{p.status}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Platform Orders */}
      <Card className="overflow-visible">
        <div className="border-b border-subtle px-5 py-4 sm:px-6">
          <h2 className="text-base font-bold text-ink">Recent order activity</h2>
        </div>
        <Table
          caption="Recent platform orders with buyer, status, total, and timestamp"
          minWidth="42rem"
          className="rounded-none border-0 shadow-none"
        >
          <thead className={tableHeadClass}>
            <tr>
              <th className={tableHeaderCellClass}>Order ID</th>
              <th className={tableHeaderCellClass}>Buyer</th>
              <th className={tableHeaderCellClass}>Status</th>
              <th className={tableHeaderCellClass}>Total</th>
              <th className={tableHeaderCellClass}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {reports.recentOrders.map((o) => (
              <tr key={o.id} className={tableRowClass}>
                <td className={`${tableCellClass} font-mono text-xs text-ink-muted`}>
                  #{o.id.slice(-10)}
                </td>
                <td className={tableCellClass}>
                  <p className="font-medium text-ink">{o.buyer.name}</p>
                  <p className="text-xs text-ink-subtle">{o.buyer.email}</p>
                </td>
                <td className={tableCellClass}>
                  <Badge variant={getOrderStatusBadgeVariant(o.status)}>
                    {getOrderStatusLabel(o.status)}
                  </Badge>
                </td>
                <td className={`${tableCellClass} font-bold text-ink`}>
                  {formatPriceCents(o.totalCents)}
                </td>
                <td className={`${tableCellClass} text-xs text-ink-subtle`}>
                  {formatDateTime(o.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
