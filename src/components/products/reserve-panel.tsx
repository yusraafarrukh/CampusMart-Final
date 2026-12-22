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
            className="mb-1.5 block text-xs font-medium text-ink-muted"
          >
            Quantity
          </label>
          <div className="inline-flex items-center overflow-hidden rounded-control border border-subtle-strong bg-surface">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || disabled}
              aria-label="Decrease quantity"
              className="cm-tap flex items-center justify-center text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:opacity-40 cursor-pointer"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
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
              className="h-11 w-14 border-x border-subtle text-center text-sm font-semibold text-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty || disabled}
              aria-label="Increase quantity"
              className="cm-tap flex items-center justify-center text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-ink-subtle">Reservation total</p>
          <p className="text-xl font-bold text-ink">
            {formatPriceCents(priceCents * quantity)}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="reserve-notes" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Pickup note (optional)
        </label>
        <input
          id="reserve-notes"
          type="text"
          maxLength={300}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Can meet outside CS lobby after 2 PM"
          className="h-11 w-full rounded-control border border-subtle-strong bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-brand-500"
        />
      </div>

      <button
        type="button"
        onClick={handleReserve}
        disabled={initialStock <= 0 || isPending || !authChecked}
        className="h-12 w-full cursor-pointer rounded-control bg-brand-600 px-5 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700 disabled:bg-subtle-strong disabled:text-ink-subtle disabled:cursor-not-allowed"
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
          className="flex items-start gap-2 rounded-control border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-sm text-danger-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {successOrderId && (
        <div
          role="status"
          className="space-y-2 rounded-control border border-success-200 bg-success-50 p-3.5 text-sm text-success-800"
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Reservation confirmed!
          </div>
          <p className="text-xs text-success-700">
            Stock was atomically locked for your pickup. Track your order anytime.
          </p>
          <Link
            href={`/account/orders/${successOrderId}`}
            className="inline-flex items-center text-xs font-semibold text-success-800 underline hover:no-underline"
          >
            View order details →
          </Link>
        </div>
      )}
    </div>
  );
}
