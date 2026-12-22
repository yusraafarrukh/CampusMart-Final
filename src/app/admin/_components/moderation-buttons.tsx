"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteReviewAction,
  moderateProductStatusAction,
  updateVendorStatusAction,
} from "@/actions/admin";

export function VendorModerationButtons({
  vendorId,
  currentStatus,
}: {
  vendorId: string;
  currentStatus: "PENDING" | "APPROVED" | "SUSPENDED";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function setStatus(status: "PENDING" | "APPROVED" | "SUSPENDED") {
    startTransition(async () => {
      await updateVendorStatusAction(vendorId, status);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {currentStatus !== "APPROVED" && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => setStatus("APPROVED")}
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
        >
          Approve
        </button>
      )}
      {currentStatus !== "SUSPENDED" && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => setStatus("SUSPENDED")}
          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
        >
          Suspend
        </button>
      )}
    </div>
  );
}

export function ProductModerationButton({
  productId,
  currentStatus,
}: {
  productId: string;
  currentStatus: "PUBLISHED" | "DRAFT" | "REMOVED";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggleStatus() {
    const next = currentStatus === "REMOVED" ? "PUBLISHED" : "REMOVED";
    startTransition(async () => {
      await moderateProductStatusAction(productId, next);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={toggleStatus}
      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold disabled:opacity-50 cursor-pointer ${
        currentStatus === "REMOVED"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
      }`}
    >
      {currentStatus === "REMOVED" ? "Restore" : "Remove"}
    </button>
  );
}

export function DeleteReviewButton({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm("Permanently remove this review?")) return;
    startTransition(async () => {
      await deleteReviewAction(reviewId);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
    >
      Delete
    </button>
  );
}
