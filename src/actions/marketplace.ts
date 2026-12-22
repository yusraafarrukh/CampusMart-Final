"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logger } from "@/lib/logger";
import { reserveProductSchema, reviewSchema } from "@/lib/validation";
import { calculateLineTotalCents } from "@/lib/format";

export interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
  orderId?: string;
}

/**
 * Concurrency-safe atomic reservation (M3.4).
 * Uses a single conditional SQL UPDATE inside a PostgreSQL transaction so two
 * simultaneous requests for the final unit can never both succeed.
 */
export async function reserveProductAction(
  input: { productId: string; quantity: number; notes?: string },
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/products/${input.productId}`)}`);
  }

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
      // Atomic conditional stock decrement — PostgreSQL locks the row until commit/rollback
      const updated = await tx.$queryRaw<
        Array<{ id: string; price_cents: number; stock: number; vendor_id: string }>
      >`
        UPDATE products
        SET stock = stock - ${quantity}, updated_at = NOW()
        WHERE id = ${productId}
          AND stock >= ${quantity}
          AND status = 'PUBLISHED'
        RETURNING id, price_cents, stock, vendor_id
      `;

      if (updated.length === 0) {
        return { kind: "out_of_stock" as const };
      }

      const row = updated[0];
      const totalCents = calculateLineTotalCents(row.price_cents, quantity);

      const order = await tx.order.create({
        data: {
          buyerId: user.id,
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
        error: "Sorry, this item just sold out or does not have enough stock remaining.",
      };
    }

    revalidateTag(CACHE_TAGS.products);
    revalidateTag(CACHE_TAGS.product(productId));
    revalidatePath(`/products/${productId}`);
    revalidatePath("/account/orders");
    revalidatePath("/account");

    logger.info("product_reserved", {
      userId: user.id,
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
      userId: user.id,
      productId,
      error: err instanceof Error ? err.message : "unknown_error",
    });
    return {
      ok: false,
      error: "Could not complete your reservation right now. Please try again.",
    };
  }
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

export async function submitReviewAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    const productId = String(formData.get("productId") ?? "");
    redirect(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
  }

  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    body: formData.get("body"),
  });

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
      buyerId: user.id,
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
        userId: user.id,
        rating,
        body,
      },
    });
  } catch {
    return {
      ok: false,
      error: "You have already reviewed this product.",
    };
  }

  revalidateTag(CACHE_TAGS.reviews(productId));
  revalidateTag(CACHE_TAGS.product(productId));
  revalidatePath(`/products/${productId}`);

  logger.info("review_submitted", { userId: user.id, productId, rating });

  return { ok: true, message: "Thank you! Your verified review has been posted." };
}
