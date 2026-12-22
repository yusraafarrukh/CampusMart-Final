"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateVendorOrderStatusAction } from "@/actions/vendor";
import {
  ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
} from "@/lib/order-transitions";

const STATUS_LABELS: Record<OrderStatus, string> = {
  RESERVED: "Reserved",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function OrderStatusSelector({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  // Only transitions allowed by the order state machine are selectable.
  const allowed = ORDER_STATUS_TRANSITIONS[currentStatus];
  const hasOptions = allowed.length > 0;

  function handleChange(next: OrderStatus) {
    setStatus(next);
    setMsg(null);
    startTransition(async () => {
      const res = await updateVendorOrderStatusAction(orderId, next);
      if (res.ok) {
        setMsg("Saved");
        router.refresh();
      } else {
        setMsg(res.error ?? "Error");
        setStatus(currentStatus);
      }
    });
  }

  if (!hasOptions) {
    return (
      <span className="text-xs font-semibold text-slate-500" title="Terminal status">
        {STATUS_LABELS[currentStatus]} (final)
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Update order status"
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value as OrderStatus)}
        className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 disabled:opacity-50"
      >
        {allowed.map((option) => (
          <option key={option} value={option}>
            {STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      {msg && <span className="text-[11px] font-medium text-emerald-700">{msg}</span>}
    </div>
  );
}
