"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send, Trash2 } from "lucide-react";
import { deleteProductAction, publishProductNowAction } from "@/actions/vendor";

export function VendorProductRowActions({
  productId,
  status,
}: {
  productId: string;
  status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  function handlePublishNow() {
    setFeedback(null);
    startTransition(async () => {
      const res = await publishProductNowAction(productId);
      setFeedback(res.ok ? "Revalidated!" : res.error ?? "Failed");
      router.refresh();
    });
  }

  function handleDelete() {
    if (!window.confirm("Remove this listing from the marketplace?")) return;
    setFeedback(null);
    startTransition(async () => {
      await deleteProductAction(productId);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <button
        type="button"
        onClick={handlePublishNow}
        disabled={isPending}
        title="Publish & trigger immediate on-demand cache revalidation"
        className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-control border border-accent-200 bg-accent-50 px-3 text-xs font-semibold text-accent-700 shadow-card transition-colors hover:bg-accent-100 disabled:opacity-50"
      >
        <Send className="h-3.5 w-3.5" aria-hidden="true" />
        {status === "PUBLISHED" ? "Revalidate" : "Publish now"}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        aria-label="Delete listing"
        className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-control border border-danger-200 bg-danger-50 px-3 text-xs font-semibold text-danger-700 shadow-card transition-colors hover:bg-danger-100 disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        Remove
      </button>
      {feedback && (
        <span className="text-[11px] font-medium text-success-700">{feedback}</span>
      )}
    </div>
  );
}
