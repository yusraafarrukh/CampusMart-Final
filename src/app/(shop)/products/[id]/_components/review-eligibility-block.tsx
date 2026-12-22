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
        className="h-20 rounded-card cm-skeleton"
      />
    );
  }

  if (state.canReview) {
    return <ReviewForm productId={productId} />;
  }

  if (state.authenticated && state.hasReviewed) {
    return (
      <p className="rounded-control border border-success-200 bg-success-50 px-4 py-2.5 text-xs font-medium text-success-800">
        You have already submitted a verified review for this product.
      </p>
    );
  }

  if (state.authenticated && !state.hasCompletedOrder) {
    return (
      <p className="rounded-control bg-surface-muted px-4 py-2.5 text-xs text-ink-muted">
        Verified reviews unlock once you have a completed order for this listing.
      </p>
    );
  }

  return (
    <p className="rounded-control bg-surface-muted px-4 py-2.5 text-xs text-ink-muted">
      Sign in as a buyer with a completed order to leave a verified review.
    </p>
  );
}
