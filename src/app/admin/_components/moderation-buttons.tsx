"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteReviewAction,
  moderateProductStatusAction,
  updateVendorStatusAction,
} from "@/actions/admin";

const MODERATION_BUTTON_BASE =
  "inline-flex h-11 items-center rounded-control border px-3 text-xs font-semibold shadow-card transition-colors disabled:opacity-50 cursor-pointer";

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
          className={`${MODERATION_BUTTON_BASE} border-success-200 bg-success-50 text-success-700 hover:bg-success-100`}
        >
          Approve
        </button>
      )}
      {currentStatus !== "SUSPENDED" && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => setStatus("SUSPENDED")}
          className={`${MODERATION_BUTTON_BASE} border-danger-200 bg-danger-50 text-danger-700 hover:bg-danger-100`}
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
      className={`${MODERATION_BUTTON_BASE} ${
        currentStatus === "REMOVED"
          ? "border-success-200 bg-success-50 text-success-700 hover:bg-success-100"
          : "border-danger-200 bg-danger-50 text-danger-700 hover:bg-danger-100"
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
      className={`${MODERATION_BUTTON_BASE} border-danger-200 bg-danger-50 text-danger-700 hover:bg-danger-100`}
    >
      Delete
    </button>
  );
}
