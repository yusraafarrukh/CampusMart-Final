"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logger } from "@/lib/logger";
import { reserveProductSchema, reviewSchema } from "@/lib/validation";
import { calculateLineTotalCents } from "@/lib/format";
import { canUserReviewProduct } from "@/lib/queries/private";

export interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
  orderId?: string;
}

export type ReserveOutcome =
  | { ok: true; orderId: string; message: string }
  | { ok: false; error: string; conflict?: boolean };

/**
 * Shared, concurrency-safe atomic reservation core (M3.4).
 * Uses a single conditional SQL UPDATE inside a PostgreSQL transaction so two
 * simultaneous requests for the final unit can never both succeed. The vendor
 * must also be APPROVED, so a suspended storefront's listings cannot be bought.
 *
 * Called by both the Server Action and POST /api/orders/reserve so the atomic
 * SQL exists in exactly one place.
 */
export async function reserveProductCore(
  userId: string,
  input: { productId: string; quantity: number; notes?: string },
): Promise<ReserveOutcome> {
  const parsed = reserveProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid reservation input.",
    };
  }

  const { productId, quantity, notes } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Atomic conditional stock decrement â€” PostgreSQL locks the row until commit/rollback.
      // The vendor subquery keeps suspended vendors unreservable in the same atomic statement.
      const updated = await tx.$queryRaw<
        Array<{ id: string; price_cents: number; stock: number; vendor_id: string }>
      >`
        UPDATE products
        SET stock = stock - ${quantity}, updated_at = NOW()
        WHERE id = ${productId}
          AND stock >= ${quantity}
          AND status = 'PUBLISHED'
          AND vendor_id IN (SELECT id FROM vendors WHERE status = 'APPROVED')
        RETURNING id, price_cents, stock, vendor_id
      `;

      if (updated.length === 0) {
        return { kind: "out_of_stock" as const };
      }

      const row = updated[0];
      const totalCents = calculateLineTotalCents(row.price_cents, quantity);

      const order = await tx.order.create({
        data: {
          buyerId: userId,
          status: "RESERVED",
          totalCents,
          notes: notes?.trim() || null,
          items: {
            create: {
              productId: row.id,
              quantity,
              unitPriceCents: row.price_cents,
            },
          },
        },
        select: { id: true },
      });

      return { kind: "reserved" as const, orderId: order.id, newStock: row.stock };
    });

    if (result.kind === "out_of_stock") {
      return {
        ok: false,
        conflict: true,
        error: "Sorry, this item just sold out or does not have enough stock remaining.",
      };
    }

    revalidateTag(CACHE_TAGS.products);
    revalidateTag(CACHE_TAGS.product(productId));
    revalidatePath(`/products/${productId}`);
    revalidatePath("/account/orders");
    revalidatePath("/account");

    logger.info("product_reserved", {
      userId,
      productId,
      orderId: result.orderId,
      quantity,
      remainingStock: result.newStock,
    });

    return {
      ok: true,
      orderId: result.orderId,
      message: "Product reserved successfully!",
    };
  } catch (err) {
    logger.error("product_reserve_failed", {
      userId,
      productId,
      error: err instanceof Error ? err.message : "unknown_error",
    });
    return {
      ok: false,
      error: "Could not complete your reservation right now. Please try again.",
    };
  }
}

export async function reserveProductAction(
  input: { productId: string; quantity: number; notes?: string },
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/products/${input.productId}`)}`);
  }

  return reserveProductCore(user.id, input);
}


/**
 * Fetch wishlist state for a product (used by client-side wishlist heart on ISR pages).
 * Returns null if user is not authenticated.
 */
export async function getWishlistStateAction(
  productId: string,
): Promise<{ wishlisted: boolean; authenticated: boolean }> {
  const user = await getCurrentUser();
  if (!user) {
    return { wishlisted: false, authenticated: false };
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
    select: { productId: true },
  });

  return { wishlisted: Boolean(existing), authenticated: true };
}

export async function toggleWishlistAction(productId: string): Promise<{
  ok: boolean;
  wishlisted?: boolean;
  error?: string;
}> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
  }

  if (!productId) {
    return { ok: false, error: "Product ID is required." };
  }

  const productExists = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!productExists) {
    return { ok: false, error: "Product not found." };
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
    select: { productId: true },
  });

  if (existing) {
    await prisma.wishlistItem.delete({
      where: { userId_productId: { userId: user.id, productId } },
    });
    revalidatePath("/account/wishlist");
    revalidatePath("/account");
    return { ok: true, wishlisted: false };
  }

  await prisma.wishlistItem.create({
    data: { userId: user.id, productId },
  });
  revalidatePath("/account/wishlist");
  revalidatePath("/account");
  return { ok: true, wishlisted: true };
}

export type ReviewOutcome =
  | { ok: true; message: string }
  | { ok: false; error: string; conflict?: boolean };

/**
 * Shared review submission core. Enforces verified-buyer eligibility and maps
 * the duplicate-review unique constraint to a conflict result so both the Server
 * Action and POST /api/reviews can surface HTTP 409 consistently.
 */
export async function submitReviewCore(
  userId: string,
  input: { productId: string; rating: number; body: string },
): Promise<ReviewOutcome> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid review input.",
    };
  }

  const { productId, rating, body } = parsed.data;

  // Enforce eligibility: only buyers with a COMPLETED order for this product may review
  const completedOrder = await prisma.order.findFirst({
    where: {
      buyerId: userId,
      status: "COMPLETED",
      items: { some: { productId } },
    },
    select: { id: true },
  });

  if (!completedOrder) {
    return {
      ok: false,
      error: "Only buyers with a completed order for this product can leave a review.",
    };
  }

  try {
    await prisma.review.create({
      data: {
        productId,
        userId,
        rating,
        body,
      },
    });
  } catch (err) {
    const duplicate =
      typeof err === "object" &&
      err !== null &&
      (err as { code?: string }).code === "P2002";
    return {
      ok: false,
      conflict: duplicate || undefined,
      error: duplicate
        ? "You have already reviewed this product."
        : "Could not submit your review right now. Please try again.",
    };
  }

  revalidateTag(CACHE_TAGS.reviews(productId));
  revalidateTag(CACHE_TAGS.product(productId));
  revalidatePath(`/products/${productId}`);

  logger.info("review_submitted", { userId, productId, rating });

  return { ok: true, message: "Thank you! Your verified review has been posted." };
}

/**
 * Review eligibility snapshot for the client-side review block on the ISR
 * product detail page (auth state must not be read during cached rendering).
 */
export async function getReviewEligibilityAction(productId: string): Promise<{
  authenticated: boolean;
  canReview: boolean;
  hasReviewed: boolean;
  hasCompletedOrder: boolean;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { authenticated: false, canReview: false, hasReviewed: false, hasCompletedOrder: false };
  }
  const eligibility = await canUserReviewProduct(user.id, productId);
  return { authenticated: true, ...eligibility };
}

export async function submitReviewAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    const productId = String(formData.get("productId") ?? "");
    redirect(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
  }

  return submitReviewCore(user.id, {
    productId: String(formData.get("productId") ?? ""),
    rating: Number(formData.get("rating")),
    body: String(formData.get("body") ?? ""),
  });
}
