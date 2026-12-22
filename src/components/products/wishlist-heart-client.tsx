"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { getWishlistStateAction, toggleWishlistAction } from "@/actions/marketplace";

/**
 * Client-side wishlist heart that fetches its own auth state.
 * Used on ISR product detail pages to keep them cacheable.
 */
export function WishlistHeartClient({ productId }: { productId: string }) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getWishlistStateAction(productId).then((state) => {
      setWishlisted(state.wishlisted);
      setAuthenticated(state.authenticated);
      setLoaded(true);
    });
  }, [productId]);

  function handleClick() {
    if (!authenticated) {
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

  if (!loaded) {
    return (
      <button
        type="button"
        disabled
        aria-busy="true"
        aria-label="Loading wishlist status"
        className="h-12 w-full rounded-control border border-subtle bg-surface text-sm font-medium text-ink-subtle shadow-card"
      >
        <Heart className="h-4 w-4" aria-hidden="true" />
        Loading...
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={wishlisted}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={`h-12 w-full cursor-pointer rounded-control border text-sm font-medium shadow-card transition-colors disabled:opacity-60 ${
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
