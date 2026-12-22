import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, DollarSign, Package, Plus, ShoppingCart } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getVendorDashboardData } from "@/lib/queries/private";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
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
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        No vendor storefront is linked to this account yet.
      </div>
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
    { label: "Total revenue", value: formatPriceCents(data.totalRevenueCents), icon: DollarSign },
    { label: "Units sold", value: data.unitsSold.toLocaleString(), icon: ShoppingCart },
    { label: "Published listings", value: `${data.publishedProducts}/${data.totalProducts}`, icon: Package },
    { label: "Low stock alerts", value: data.lowStockProducts, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Vendor Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage listings, stock levels, sales, and incoming student reservations.
          </p>
        </div>
        <Link
          href="/vendor/products/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-xs"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New product
        </Link>
      </div>

      {vendor.status === "PENDING" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          Your storefront is currently <strong>pending admin approval</strong>. Once approved, your listings will appear in the public catalogue.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <k.icon className="h-5 w-5 text-teal-600 mb-3" aria-hidden="true" />
            <p className="text-2xl font-extrabold text-slate-900">{k.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent incoming orders</h2>
            <Link href="/vendor/orders" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage all →
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              No incoming orders yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentOrders.map((ord) => (
                <div key={ord.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {ord.items[0]?.product.title ?? "Order"}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ord.buyer.name} · {formatDate(ord.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={getOrderStatusBadgeVariant(ord.status)}>
                      {getOrderStatusLabel(ord.status)}
                    </Badge>
                    <span className="text-sm font-bold text-slate-900">
                      {formatPriceCents(ord.totalCents)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Storefront profile</h2>
          <VendorProfileForm
            initialName={vendorFull?.name ?? vendor.name}
            initialDescription={vendorFull?.description ?? ""}
          />
        </section>
      </div>
    </div>
  );
}
