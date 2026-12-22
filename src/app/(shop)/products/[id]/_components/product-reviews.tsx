import { Star } from "lucide-react";
import { getProductReviews } from "@/lib/queries/marketplace";
import { canUserReviewProduct } from "@/lib/queries/private";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { ReviewForm } from "@/components/products/review-form";

/**
 * Streamed SSR reviews section wrapped in <Suspense> inside /products/[id] (M2.2).
 * Fetches reviews independently so the product shell is never blocked.
 */
export async function ProductReviewsSection({ productId }: { productId: string }) {
  const [{ reviews, averageRating, totalCount }, user] = await Promise.all([
    getProductReviews(productId),
    getCurrentUser(),
  ]);

  const eligibility = user
    ? await canUserReviewProduct(user.id, productId)
    : { canReview: false, hasReviewed: false, hasCompletedOrder: false };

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

      {eligibility.canReview && <ReviewForm productId={productId} />}
      {user && eligibility.hasReviewed && (
        <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
          You have already submitted a verified review for this product.
        </p>
      )}
      {user && !eligibility.hasCompletedOrder && !eligibility.hasReviewed && (
        <p className="text-xs text-slate-600 bg-slate-100 rounded-xl px-4 py-2.5">
          Verified reviews unlock once you have a completed order for this listing.
        </p>
      )}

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
