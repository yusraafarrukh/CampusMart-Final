"use client";

import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Minus, Plus, ShoppingBag, AlertCircle } from "lucide-react";
import { reserveProductAction } from "@/actions/marketplace";
import { formatPriceCents } from "@/lib/format";

export function ReservePanel({
  productId,
  priceCents,
  initialStock,
}: {
  productId: string;
  priceCents: number;
  initialStock: number;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Check auth state client-side to keep parent page ISR-cacheable
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        setIsAuthenticated(Boolean(data.user));
        setAuthChecked(true);
      })
      .catch(() => {
        setIsAuthenticated(false);
        setAuthChecked(true);
      });
  }, []);

  const maxQty = Math.min(Math.max(initialStock, 1), 10);
  const disabled = initialStock <= 0 || isPending;

  function handleReserve() {
    setError(null);
    setSuccessOrderId(null);

    if (!isAuthenticated) {
      // Sample scenario 1: redirect visitor to login and return to this exact product page
      router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }

    startTransition(async () => {
      const result = await reserveProductAction({
        productId,
        quantity,
        notes: notes.trim() || undefined,
      });

      if (!result.ok) {
        setError(result.error ?? "Unable to reserve this item.");
        return;
      }

      if (result.orderId) {
        setSuccessOrderId(result.orderId);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <label
            htmlFor="reserve-qty"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Quantity
          </label>
          <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || disabled}
              aria-label="Decrease quantity"
              className="h-9 w-9 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer rounded-l-lg"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <input
              id="reserve-qty"
              type="number"
              min={1}
              max={maxQty}
              value={quantity}
              onChange={(e) => {
                const val = Number.parseInt(e.target.value, 10);
                if (!Number.isNaN(val)) {
                  setQuantity(Math.min(maxQty, Math.max(1, val)));
                }
              }}
              className="h-9 w-12 text-center text-sm font-semibold text-slate-900 border-x border-slate-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty || disabled}
              aria-label="Increase quantity"
              className="h-9 w-9 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer rounded-r-lg"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Reservation total</p>
          <p className="text-xl font-bold text-slate-900">
            {formatPriceCents(priceCents * quantity)}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="reserve-notes" className="block text-xs font-medium text-slate-600 mb-1">
          Pickup note (optional)
        </label>
        <input
          id="reserve-notes"
          type="text"
          maxLength={300}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Can meet outside CS lobby after 2 PM"
          className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm placeholder:text-slate-400 focus:border-indigo-500"
        />
      </div>

      <button
        type="button"
        onClick={handleReserve}
        disabled={initialStock <= 0 || isPending || !authChecked}
        className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        {!authChecked
          ? "Loading..."
          : initialStock <= 0
            ? "Currently sold out"
            : isPending
              ? "Reserving atomically..."
              : isAuthenticated
                ? "Reserve now"
                : "Sign in to reserve"}
      </button>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {successOrderId && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 space-y-2"
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Reservation confirmed!
          </div>
          <p className="text-xs text-emerald-700">
            Stock was atomically locked for your pickup. Track your order anytime.
          </p>
          <Link
            href={`/account/orders/${successOrderId}`}
            className="inline-flex items-center font-semibold text-emerald-900 underline hover:no-underline text-xs"
          >
            View order details →
          </Link>
        </div>
      )}
    </div>
  );
}
