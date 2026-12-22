import { Star } from "lucide-react";
import { getProductReviews } from "@/lib/queries/marketplace";
import { formatDate } from "@/lib/format";
import { ReviewEligibilityBlock } from "./review-eligibility-block";

/**
 * Streamed SSR reviews section wrapped in <Suspense> inside /products/[id] (M2.2).
 * Fetches reviews independently so the product shell is never blocked. It never
 * reads cookies/auth so the ISR cache entry stays shared across visitors; the
 * personalized review form is a small client leaf (ReviewEligibilityBlock).
 */
export async function ProductReviewsSection({ productId }: { productId: string }) {
  const { reviews, averageRating, totalCount } = await getProductReviews(productId);

  return (
    <section aria-labelledby="reviews-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
        <div>
          <h2 id="reviews-heading" className="text-xl font-bold text-ink">
            Student reviews ({totalCount})
          </h2>
          {totalCount > 0 && (
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <Star className="h-4 w-4 fill-warning-400 text-warning-400" aria-hidden="true" />
              <strong className="text-ink">{averageRating.toFixed(1)}</strong> average rating
            </p>
          )}
        </div>
      </div>

      <ReviewEligibilityBlock productId={productId} />

      {reviews.length === 0 ? (
        <div className="rounded-panel border border-dashed border-subtle-strong bg-surface p-8 text-center text-sm text-ink-muted">
          No reviews yet. Be the first verified buyer to share feedback!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="space-y-2.5 rounded-card border border-subtle bg-surface p-5 shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {review.user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">{review.user.name}</p>
                    <p className="text-[11px] text-ink-subtle">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <div
                  className="inline-flex items-center gap-0.5"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating ? "fill-warning-400 text-warning-400" : "text-subtle"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm leading-relaxed text-ink-muted">{review.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
