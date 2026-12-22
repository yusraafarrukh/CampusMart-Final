import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Package, ShoppingBag, Star } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerAccountSummary } from "@/lib/queries/private";
import { formatDate, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const user = await requireAuth("/account");
  const summary = await getBuyerAccountSummary(user.id);

  const stats = [
    { label: "Total orders", value: summary.orderCount, icon: <Package className="h-5 w-5" aria-hidden="true" />, href: "/account/orders" },
    { label: "Active reservations", value: summary.activeReservations, icon: <ShoppingBag className="h-5 w-5" aria-hidden="true" />, href: "/account/orders" },
    { label: "Saved items", value: summary.wishlistCount, icon: <Heart className="h-5 w-5" aria-hidden="true" />, href: "/account/wishlist" },
    { label: "Reviews written", value: summary.reviewCount, icon: <Star className="h-5 w-5" aria-hidden="true" />, href: "/account/orders" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Track your private campus reservations, saved wishlist items, and verified reviews.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-card transition-all focus-visible:shadow-raised">
            <StatCard icon={s.icon} label={s.label} value={s.value} className="h-full" />
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Recent reservations"
          actions={
            <Link
              href="/account/orders"
              className="inline-flex min-h-[32px] items-center rounded-control px-1 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-800"
            >
              View all →
            </Link>
          }
        />

        {summary.recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            You have no reservations yet.{" "}
            <Link
              href="/products"
              className="font-semibold text-brand-600 hover:underline"
            >
              Browse the catalogue
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-subtle">
            {summary.recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-muted sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {order.items[0]?.product.title ?? "Campus order"}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-subtle">
                    Order #{order.id.slice(-8)} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                    {getOrderStatusLabel(order.status)}
                  </Badge>
                  <span className="text-sm font-bold text-ink">
                    {formatPriceCents(order.totalCents)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
