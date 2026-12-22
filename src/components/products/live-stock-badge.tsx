"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

interface LiveStockBadgeProps {
  productId: string;
  initialStock: number;
}

/**
 * CSR live stock indicator (M2.2 & M2.3).
 * Polls GET /api/products/[id]/stock (Cache-Control: no-store) without reloading
 * the page, allowing the surrounding /products/[id] route to remain ISR/static.
 */
export function LiveStockBadge({ productId, initialStock }: LiveStockBadgeProps) {
  const [stock, setStock] = useState(initialStock);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchStock() {
      if (document.visibilityState === "hidden") return;
      setPolling(true);
      try {
        const res = await fetch(`/api/products/${productId}/stock`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok: boolean;
          data?: { stock: number; checkedAt: string };
        };
        if (active && json.ok && json.data) {
          setStock(json.data.stock);
          setLastUpdated(new Date(json.data.checkedAt).toLocaleTimeString());
        }
      } catch {
        // Silently keep last known value on transient network hiccup
      } finally {
        if (active) setPolling(false);
      }
    }

    fetchStock();
    const interval = setInterval(fetchStock, 12_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [productId]);

  const inStock = stock > 0;
  const lowStock = stock > 0 && stock <= 3;

  return (
    <div className="inline-flex flex-wrap items-center gap-2" aria-live="polite">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
          !inStock
            ? "bg-rose-50 text-rose-700 border-rose-200"
            : lowStock
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            !inStock
              ? "bg-rose-500"
              : lowStock
                ? "bg-amber-500 animate-pulse"
                : "bg-emerald-500 animate-pulse"
          }`}
          aria-hidden="true"
        />
        {!inStock
          ? "Out of stock"
          : lowStock
            ? `Low stock — ${stock} left`
            : `In stock (${stock} available)`}
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
        <RefreshCw
          className={`h-3 w-3 ${polling ? "animate-spin text-indigo-500" : ""}`}
          aria-hidden="true"
        />
        {lastUpdated ? `Live · ${lastUpdated}` : "Live stock"}
      </span>
    </div>
  );
}
