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
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
        {state.message ?? "Review submitted successfully."}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4"
    >
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      <div>
        <h3 className="text-sm font-bold text-slate-900">Write a verified review</h3>
        <p className="text-xs text-slate-600 mt-0.5">
          Share your pickup experience and item condition with other students.
        </p>
      </div>

      <div>
        <span className="block text-xs font-medium text-slate-700 mb-1.5">Your rating</span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating out of 5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className="p-1 cursor-pointer"
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 hover:text-amber-300"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-semibold text-slate-600">{rating}/5</span>
        </div>
      </div>

      <div>
        <label htmlFor="review-body" className="block text-xs font-medium text-slate-700 mb-1">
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
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500"
        />
      </div>

      {state.error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
      >
        {isPending ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
