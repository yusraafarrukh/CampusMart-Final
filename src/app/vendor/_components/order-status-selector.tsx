"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateVendorOrderStatusAction } from "@/actions/vendor";

export function OrderStatusSelector({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: "RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function handleChange(next: "RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED") {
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

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Update order status"
        value={status}
        disabled={isPending}
        onChange={(e) =>
          handleChange(
            e.target.value as "RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED",
          )
        }
        className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 disabled:opacity-50"
      >
        <option value="RESERVED">Reserved</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="COMPLETED">Completed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
      {msg && <span className="text-[11px] font-medium text-emerald-700">{msg}</span>}
    </div>
  );
}
