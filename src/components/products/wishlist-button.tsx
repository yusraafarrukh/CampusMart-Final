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
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-60 ${
        compact ? "h-9 px-3 text-xs font-medium" : "h-11 px-4 text-sm font-medium w-full"
      } ${
        wishlisted
          ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <Heart
        className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`}
        aria-hidden="true"
      />
      {wishlisted ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}
