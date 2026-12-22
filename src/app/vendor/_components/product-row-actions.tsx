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
        className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 disabled:opacity-50 cursor-pointer"
      >
        <Send className="h-3 w-3" aria-hidden="true" />
        {status === "PUBLISHED" ? "Revalidate" : "Publish now"}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        aria-label="Delete listing"
        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
      >
        <Trash2 className="h-3 w-3" aria-hidden="true" />
        Remove
      </button>
      {feedback && (
        <span className="text-[11px] font-medium text-emerald-700">{feedback}</span>
      )}
    </div>
  );
}
