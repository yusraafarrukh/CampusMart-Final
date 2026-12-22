import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, DollarSign, Package, Plus, ShoppingCart } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getVendorDashboardData } from "@/lib/queries/private";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { VendorProfileForm } from "../_components/vendor-profile-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
};

export default async function VendorDashboardPage() {
  const user = await requireRole(["VENDOR", "ADMIN"], "/vendor/dashboard");
  const vendor = user.vendor;

  if (!vendor) {
    return (
      <Alert variant="warning" title="No storefront linked">
        No vendor storefront is linked to this account yet.
      </Alert>
    );
  }

  const [data, vendorFull] = await Promise.all([
    getVendorDashboardData(vendor.id),
    prisma.vendor.findUnique({
      where: { id: vendor.id },
      select: { name: true, description: true },
    }),
  ]);

  const kpis = [
    { label: "Total revenue", value: formatPriceCents(data.totalRevenueCents), icon: <DollarSign className="h-5 w-5" aria-hidden="true" /> },
    { label: "Units sold", value: data.unitsSold.toLocaleString(), icon: <ShoppingCart className="h-5 w-5" aria-hidden="true" /> },
    { label: "Published listings", value: `${data.publishedProducts}/${data.totalProducts}`, icon: <Package className="h-5 w-5" aria-hidden="true" /> },
    { label: "Low stock alerts", value: data.lowStockProducts, icon: <AlertTriangle className="h-5 w-5" aria-hidden="true" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Vendor Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage listings, stock levels, sales, and incoming student reservations.
          </p>
        </div>
        <Link
          href="/vendor/products/new"
          className="inline-flex h-11 items-center gap-1.5 rounded-control bg-brand-600 px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New product
        </Link>
      </div>

      {vendor.status === "PENDING" && (
        <Alert variant="warning" title="Approval pending">
          Your storefront is currently <strong>pending admin approval</strong>. Once approved,
          your listings will appear in the public catalogue.
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <StatCard key={k.label} icon={k.icon} label={k.label} value={k.value} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="overflow-hidden xl:col-span-7">
          <CardHeader
            title="Recent incoming orders"
            actions={
              <Link
                href="/vendor/orders"
                className="inline-flex min-h-[32px] items-center rounded-control px-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                Manage all →
              </Link>
            }
          />
          {data.recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No incoming orders yet.
            </div>
          ) : (
            <div className="divide-y divide-subtle">
              {data.recentOrders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {ord.items[0]?.product.title ?? "Order"}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-subtle">
                      {ord.buyer.name} · {formatDate(ord.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge variant={getOrderStatusBadgeVariant(ord.status)}>
                      {getOrderStatusLabel(ord.status)}
                    </Badge>
                    <span className="text-sm font-bold text-ink">
                      {formatPriceCents(ord.totalCents)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4 p-6 xl:col-span-5">
          <h2 className="text-base font-bold text-ink">Storefront profile</h2>
          <VendorProfileForm
            initialName={vendorFull?.name ?? vendor.name}
            initialDescription={vendorFull?.description ?? ""}
          />
        </Card>
      </div>
    </div>
  );
}
