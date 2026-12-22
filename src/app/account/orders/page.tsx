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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-600 mt-1">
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
                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative h-16 w-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <Image
                        src={imgUrl}
                        alt={firstItem?.product.title ?? "Order item"}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-slate-500">
                          #{order.id.slice(-10)}
                        </span>
                        <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                          {getOrderStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <h2 className="text-sm font-bold text-slate-900 truncate">
                        {firstItem?.product.title ?? "Marketplace order"}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatDateTime(order.createdAt)} · {order.items.length} item line{order.items.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-base font-extrabold text-slate-900">
                      {formatPriceCents(order.totalCents)}
                    </p>
                    <p className="text-xs font-semibold text-indigo-600 mt-0.5">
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
