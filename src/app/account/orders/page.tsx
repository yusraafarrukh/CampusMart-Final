import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Package } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerOrders } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders",
};

export default async function AccountOrdersPage() {
  const user = await requireAuth("/account/orders");
  const orders = await getBuyerOrders(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">My Orders</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Private reservation history rendered dynamically per request (never cached).
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="No orders yet"
          description="Reserve textbooks, electronics, or society merch and track pickup status here."
          actionLabel="Explore products"
          actionHref="/products"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const firstItem = order.items[0];
            const imgUrl = firstItem?.product.images[0]?.url ?? "/images/cat-books.svg";
            return (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block rounded-card border border-subtle bg-surface p-5 shadow-card transition-all hover:border-brand-300 hover:shadow-raised"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-control bg-surface-muted">
                      <Image
                        src={imgUrl}
                        alt={firstItem?.product.title ?? "Order item"}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-ink-subtle">
                          #{order.id.slice(-10)}
                        </span>
                        <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                          {getOrderStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <h2 className="truncate text-sm font-bold text-ink">
                        {firstItem?.product.title ?? "Marketplace order"}
                      </h2>
                      <p className="mt-0.5 text-xs text-ink-subtle">
                        {formatDateTime(order.createdAt)} · {order.items.length} item line
                        {order.items.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <p className="text-base font-extrabold text-ink">
                      {formatPriceCents(order.totalCents)}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-brand-600">
                      View details →
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
