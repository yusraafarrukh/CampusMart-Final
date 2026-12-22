import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Package, ShoppingBag, Star } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerAccountSummary } from "@/lib/queries/private";
import { formatDate, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const user = await requireAuth("/account");
  const summary = await getBuyerAccountSummary(user.id);

  const stats = [
    { label: "Total orders", value: summary.orderCount, icon: Package, href: "/account/orders" },
    { label: "Active reservations", value: summary.activeReservations, icon: ShoppingBag, href: "/account/orders" },
    { label: "Saved items", value: summary.wishlistCount, icon: Heart, href: "/account/wishlist" },
    { label: "Reviews written", value: summary.reviewCount, icon: Star, href: "/account/orders" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Track your private campus reservations, saved wishlist items, and verified reviews.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 transition-colors"
          >
            <s.icon className="h-5 w-5 text-indigo-600 mb-3" aria-hidden="true" />
            <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent reservations</h2>
          <Link href="/account/orders" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
            View all →
          </Link>
        </div>

        {summary.recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            You have no reservations yet.{" "}
            <Link href="/products" className="text-indigo-600 font-semibold hover:underline">
              Browse the catalogue
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {summary.recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {order.items[0]?.product.title ?? "Campus order"}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Order #{order.id.slice(-8)} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                    {getOrderStatusLabel(order.status)}
                  </Badge>
                  <span className="text-sm font-bold text-slate-900">
                    {formatPriceCents(order.totalCents)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
