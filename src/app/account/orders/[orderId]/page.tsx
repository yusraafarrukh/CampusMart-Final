import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, PackageCheck, XCircle } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerOrderById } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";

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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>
        <Badge variant={getOrderStatusBadgeVariant(order.status)}>
          {getOrderStatusLabel(order.status)}
        </Badge>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-mono text-slate-500">ORDER ID: {order.id}</p>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              Reservation details
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Total amount</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {formatPriceCents(order.totalCents)}
            </p>
          </div>
        </div>

        {/* Status timeline */}
        {order.status === "CANCELLED" ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 font-medium">
            <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            This reservation was cancelled. Any held stock has been released.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {STEPS.map((step, idx) => {
              const reached = idx <= currentStepIdx;
              return (
                <div
                  key={step.key}
                  className={`rounded-xl border p-3.5 text-center ${
                    reached
                      ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  <step.icon className="h-5 w-5 mx-auto mb-1.5" aria-hidden="true" />
                  <p className="text-xs font-semibold">{step.label}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Line items */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Items reserved</h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {order.items.map((item) => {
              const imgUrl = item.product.images[0]?.url ?? "/images/cat-books.svg";
              return (
                <div key={item.id} className="flex items-center justify-between gap-4 p-4 bg-white">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-14 w-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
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
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-700 truncate block"
                      >
                        {item.product.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.product.vendor.name} · Qty {item.quantity} ×{" "}
                        {formatPriceCents(item.unitPriceCents)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-900 shrink-0">
                    {formatPriceCents(item.unitPriceCents * item.quantity)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {order.notes && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Pickup note
            </p>
            <p>{order.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
