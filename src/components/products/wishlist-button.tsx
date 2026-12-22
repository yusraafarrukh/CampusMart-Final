"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/actions/marketplace";

export function WishlistButton({
  productId,
  initialWishlisted,
  isAuthenticated,
  compact = false,
}: {
  productId: string;
  initialWishlisted: boolean;
  isAuthenticated: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }

    const next = !wishlisted;
    setWishlisted(next);
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (!res.ok) {
        setWishlisted(!next);
      } else if (typeof res.wishlisted === "boolean") {
        setWishlisted(res.wishlisted);
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={wishlisted}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex ${compact ? "h-11 px-3" : "h-12 w-full px-4"} items-center justify-center gap-2 rounded-control border text-xs font-semibold shadow-card transition-colors cursor-pointer disabled:opacity-60 ${
        wishlisted
          ? "border-danger-200 bg-danger-50 text-danger-700 hover:bg-danger-100"
          : "border-subtle-strong bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink"
      }`}
    >
        <Heart
        className={`h-4 w-4 ${wishlisted ? "fill-danger-600 text-danger-600" : ""}`}
        aria-hidden="true"
      />
      {wishlisted ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}
