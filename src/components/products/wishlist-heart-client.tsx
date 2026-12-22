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
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-slate-700 h-11 px-4 text-sm font-medium w-full opacity-60"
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
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-60 h-11 px-4 text-sm font-medium w-full ${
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
