"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction, type ActionResult } from "@/actions/marketplace";

const initialState: ActionResult = { ok: false };

export function ReviewForm({ productId }: { productId: string }) {
  const [state, formAction, isPending] = useActionState(submitReviewAction, initialState);
  const [rating, setRating] = useState(5);

  if (state.ok) {
    return (
      <div className="rounded-control border border-success-200 bg-success-50 p-4 text-sm text-success-800">
        {state.message ?? "Review submitted successfully."}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-panel border border-subtle bg-surface-muted p-5 shadow-card"
    >
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      <div>
        <h3 className="text-sm font-bold text-ink">Write a verified review</h3>
        <p className="mt-0.5 text-xs text-ink-muted">
          Share your pickup experience and item condition with other students.
        </p>
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-medium text-ink-muted">Your rating</span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating out of 5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className="cm-tap flex cursor-pointer items-center justify-center rounded-control transition-colors hover:bg-surface"
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  star <= rating
                    ? "fill-warning-400 text-warning-400"
                    : "text-subtle-strong hover:text-warning-300"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-semibold text-ink-muted">{rating}/5</span>
        </div>
      </div>

      <div>
        <label htmlFor="review-body" className="mb-1 block text-xs font-medium text-ink-muted">
          Review comment
        </label>
        <textarea
          id="review-body"
          name="body"
          rows={3}
          required
          minLength={5}
          maxLength={1500}
          placeholder="How was the item quality and campus pickup?"
          className="w-full rounded-control border border-subtle-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-brand-500"
        />
      </div>

      {state.error && (
        <p role="alert" className="text-xs font-medium text-danger-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700 disabled:opacity-50"
      >
        {isPending ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
