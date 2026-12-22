"use client";

import { useEffect, useState } from "react";
import { getReviewEligibilityAction } from "@/actions/marketplace";
import { ReviewForm } from "@/components/products/review-form";

/**
 * Client-side review eligibility block for the ISR product detail page.
 * Auth state and verified-buyer eligibility are loaded through a Server Action
 * after hydration so the surrounding page never reads cookies during cached
 * rendering and stays ISR-cacheable.
 */
export function ReviewEligibilityBlock({ productId }: { productId: string }) {
  const [state, setState] = useState<{
    loaded: boolean;
    authenticated: boolean;
    canReview: boolean;
    hasReviewed: boolean;
    hasCompletedOrder: boolean;
  }>({
    loaded: false,
    authenticated: false,
    canReview: false,
    hasReviewed: false,
    hasCompletedOrder: false,
  });

  useEffect(() => {
    let cancelled = false;
    getReviewEligibilityAction(productId).then((eligibility) => {
      if (!cancelled) setState({ loaded: true, ...eligibility });
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  if (!state.loaded) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading review status"
        className="h-16 rounded-2xl cm-skeleton"
      />
    );
  }

  if (state.canReview) {
    return <ReviewForm productId={productId} />;
  }

  if (state.authenticated && state.hasReviewed) {
    return (
      <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
        You have already submitted a verified review for this product.
      </p>
    );
  }

  if (state.authenticated && !state.hasCompletedOrder) {
    return (
      <p className="text-xs text-slate-600 bg-slate-100 rounded-xl px-4 py-2.5">
        Verified reviews unlock once you have a completed order for this listing.
      </p>
    );
  }

  return (
    <p className="text-xs text-slate-600 bg-slate-100 rounded-xl px-4 py-2.5">
      Sign in as a buyer with a completed order to leave a verified review.
    </p>
  );
}
