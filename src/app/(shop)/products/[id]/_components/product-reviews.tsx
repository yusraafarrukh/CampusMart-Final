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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 id="reviews-heading" className="text-xl font-bold text-slate-900">
            Student reviews ({totalCount})
          </h2>
          {totalCount > 0 && (
            <p className="text-sm text-slate-600 mt-0.5 inline-flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              <strong className="text-slate-900">{averageRating.toFixed(1)}</strong> average rating
            </p>
          )}
        </div>
      </div>

      <ReviewEligibilityBlock productId={productId} />

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          No reviews yet. Be the first verified buyer to share feedback!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                    {review.user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{review.user.name}</p>
                    <p className="text-[11px] text-slate-500">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-200"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{review.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
