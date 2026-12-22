import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, PackageCheck } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerOrderById } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Details",
};

const STEPS = [
  { key: "RESERVED", label: "Reserved", icon: Clock },
  { key: "CONFIRMED", label: "Confirmed", icon: PackageCheck },
  { key: "COMPLETED", label: "Completed", icon: CheckCircle2 },
] as const;

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireAuth(`/account/orders/${orderId}`);

  // Strict ownership check (Scenario 4): returns null for other users' orders -> 404!
  const order = await getBuyerOrderById(user.id, orderId);
  if (!order) {
    notFound();
  }

  const currentStepIdx =
    order.status === "COMPLETED"
      ? 2
      : order.status === "CONFIRMED"
        ? 1
        : order.status === "RESERVED"
          ? 0
          : -1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account/orders"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control px-1 text-sm font-medium text-ink-muted transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>
        <Badge variant={getOrderStatusBadgeVariant(order.status)}>
          {getOrderStatusLabel(order.status)}
        </Badge>
      </div>

      <Card className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-subtle pb-5">
          <div>
            <p className="font-mono text-xs text-ink-subtle">ORDER ID: {order.id}</p>
            <h1 className="mt-1 text-2xl font-extrabold text-ink">
              Reservation details
            </h1>
            <p className="mt-1 text-xs text-ink-subtle">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-ink-subtle">Total amount</p>
            <p className="text-2xl font-extrabold text-ink">
              {formatPriceCents(order.totalCents)}
            </p>
          </div>
        </div>

        {/* Status timeline */}
        {order.status === "CANCELLED" ? (
          <Alert variant="danger" title="Reservation cancelled">
            This reservation was cancelled. Any held stock has been released.
          </Alert>
        ) : (
          <ol className="grid grid-cols-3 gap-3" aria-label="Order progress">
            {STEPS.map((step, idx) => {
              const reached = idx <= currentStepIdx;
              return (
                <li
                  key={step.key}
                  aria-current={idx === currentStepIdx ? "step" : undefined}
                  className={`rounded-control border p-3.5 text-center ${
                    reached
                      ? "border-brand-200 bg-brand-50 text-brand-800"
                      : "border-subtle bg-surface-muted text-ink-subtle"
                  }`}
                >
                  <step.icon className="mx-auto mb-1.5 h-5 w-5" aria-hidden="true" />
                  <p className="text-xs font-semibold">{step.label}</p>
                </li>
              );
            })}
          </ol>
        )}

        {/* Line items */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-ink">Items reserved</h2>
          <div className="divide-y divide-subtle overflow-hidden rounded-control border border-subtle">
            {order.items.map((item) => {
              const imgUrl = item.product.images[0]?.url ?? "/images/cat-books.svg";
              return (
                <div key={item.id} className="flex items-center justify-between gap-4 bg-surface p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-control bg-surface-muted">
                      <Image
                        src={imgUrl}
                        alt={item.product.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.product.id}`}
                        className="block truncate text-sm font-semibold text-ink transition-colors hover:text-brand-700"
                      >
                        {item.product.title}
                      </Link>
                      <p className="text-xs text-ink-subtle">
                        {item.product.vendor.name} · Qty {item.quantity} ×{" "}
                        {formatPriceCents(item.unitPriceCents)}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-ink">
                    {formatPriceCents(item.unitPriceCents * item.quantity)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {order.notes && (
          <div className="rounded-control border border-subtle bg-surface-muted p-4 text-sm text-ink-muted">
            <p className="mb-1 text-xs font-semibold tracking-wider text-ink-subtle uppercase">
              Pickup note
            </p>
            <p>{order.notes}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
