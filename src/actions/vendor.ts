"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { parsePriceToCents } from "@/lib/format";
import { logger } from "@/lib/logger";
import {
  orderStatusUpdateSchema,
  productFormSchema,
  vendorProfileSchema,
} from "@/lib/validation";
import {
  isTransitionAllowed,
  restoresStockOnTransition,
  type OrderStatus,
} from "@/lib/order-transitions";

export interface VendorActionState {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

async function requireVendorContext() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/vendor/dashboard");
  if (user.role !== "VENDOR" && user.role !== "ADMIN") redirect("/account");
  if (!user.vendor) {
    return { error: "No vendor storefront is associated with this account." as const };
  }
  return { user, vendor: user.vendor };
}

function invalidateProductCaches(productId: string, vendorSlug: string, categoryPath?: string) {
  revalidateTag(CACHE_TAGS.products);
  revalidateTag(CACHE_TAGS.product(productId));
  revalidateTag(CACHE_TAGS.vendors);
  revalidateTag(CACHE_TAGS.vendor(vendorSlug));
  revalidateTag(CACHE_TAGS.stats);
  if (categoryPath) {
    revalidateTag(CACHE_TAGS.category(categoryPath));
  }
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
  revalidatePath(`/vendors/${vendorSlug}`);
}

export async function createProductAction(
  _prevState: VendorActionState,
  formData: FormData,
): Promise<VendorActionState> {
  const ctx = await requireVendorContext();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const imagesRaw = formData.get("imagesJson");
  let images: Array<{ url: string; alt: string; position: number }> = [];
  if (typeof imagesRaw === "string" && imagesRaw.trim()) {
    try {
      const parsedImgs = JSON.parse(imagesRaw);
      if (Array.isArray(parsedImgs)) {
        images = parsedImgs.slice(0, 5).map((img, idx) => ({
          url: String(img.url || ""),
          alt: String(img.alt || "").slice(0, 160),
          position: idx,
        }));
      }
    } catch {
      return { ok: false, error: "Invalid image list payload." };
    }
  }

  const parsed = productFormSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    status: formData.get("status") ?? "PUBLISHED",
    isFeatured: formData.get("isFeatured") === "on" || formData.get("isFeatured") === "true",
    images,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const priceCents = parsePriceToCents(parsed.data.price);
  if (!priceCents || priceCents <= 0) {
    return { ok: false, error: "Price must be a valid positive amount." };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true, path: true },
  });
  if (!category) {
    return { ok: false, error: "Selected category does not exist." };
  }

  const validImages = (parsed.data.images ?? []).filter(
    (img) => img.url.startsWith("/images/") || img.url.startsWith("/api/uploads/"),
  );

  const product = await prisma.product.create({
    data: {
      vendorId: ctx.vendor.id,
      categoryId: category.id,
      title: parsed.data.title,
      description: parsed.data.description,
      priceCents,
      stock: parsed.data.stock,
      status: parsed.data.status,
      isFeatured: parsed.data.isFeatured ?? false,
      images: {
        create:
          validImages.length > 0
            ? validImages.map((img, i) => ({
                url: img.url,
                alt: img.alt || parsed.data.title,
                position: i,
              }))
            : [
                {
                  url: `/images/cat-${category.path.split("/")[0] === "dorm-living" ? "dorm" : category.path.split("/")[0]}.svg`,
                  alt: parsed.data.title,
                  position: 0,
                },
              ],
      },
    },
    select: { id: true },
  });

  invalidateProductCaches(product.id, ctx.vendor.slug, category.path);
  logger.info("vendor_product_created", {
    vendorId: ctx.vendor.id,
    productId: product.id,
  });

  redirect(`/vendor/products?created=1`);
}

export async function updateProductAction(
  productId: string,
  _prevState: VendorActionState,
  formData: FormData,
): Promise<VendorActionState> {
  const ctx = await requireVendorContext();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  // Strict server-side ownership verification
  const existing = await prisma.product.findFirst({
    where: { id: productId, vendorId: ctx.vendor.id },
    select: { id: true, category: { select: { path: true } } },
  });
  if (!existing) {
    return { ok: false, error: "Product not found or you do not have permission to edit it." };
  }

  const imagesRaw = formData.get("imagesJson");
  let images: Array<{ url: string; alt: string; position: number }> | undefined;
  if (typeof imagesRaw === "string" && imagesRaw.trim()) {
    try {
      const parsedImgs = JSON.parse(imagesRaw);
      if (Array.isArray(parsedImgs)) {
        images = parsedImgs.slice(0, 5).map((img, idx) => ({
          url: String(img.url || ""),
          alt: String(img.alt || "").slice(0, 160),
          position: idx,
        }));
      }
    } catch {
      return { ok: false, error: "Invalid image list payload." };
    }
  }

  const parsed = productFormSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    status: formData.get("status") ?? "PUBLISHED",
    isFeatured: formData.get("isFeatured") === "on" || formData.get("isFeatured") === "true",
    images,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const priceCents = parsePriceToCents(parsed.data.price);
  if (!priceCents || priceCents <= 0) {
    return { ok: false, error: "Price must be a valid positive amount." };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true, path: true },
  });
  if (!category) {
    return { ok: false, error: "Selected category does not exist." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: existing.id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        categoryId: category.id,
        priceCents,
        stock: parsed.data.stock,
        status: parsed.data.status,
        isFeatured: parsed.data.isFeatured ?? false,
      },
    });

    if (images) {
      const safeImages = images.filter(
        (img) => img.url.startsWith("/images/") || img.url.startsWith("/api/uploads/"),
      );
      if (safeImages.length > 0) {
        await tx.productImage.deleteMany({ where: { productId: existing.id } });
        await tx.productImage.createMany({
          data: safeImages.map((img, i) => ({
            productId: existing.id,
            url: img.url,
            alt: img.alt || parsed.data.title,
            position: i,
          })),
        });
      }
    }
  });

  invalidateProductCaches(existing.id, ctx.vendor.slug, category.path);
  revalidatePath(`/vendor/products`);
  revalidatePath(`/vendor/products/${existing.id}/edit`);
  logger.info("vendor_product_updated", {
    vendorId: ctx.vendor.id,
    productId: existing.id,
    priceCents,
  });

  return {
    ok: true,
    message: "Changes saved and catalogue cache invalidated immediately.",
  };
}

/**
 * Explicit "Publish Now" action (M2.5 / sample scenario 2):
 * sets product status to PUBLISHED and triggers immediate on-demand revalidation.
 * REMOVED listings are soft-deleted moderation outcomes and are never resurrected;
 * the guard is enforced both in the pre-check and in the conditional UPDATE so a
 * race with an admin moderation cannot re-publish a removed listing.
 */
export async function publishProductNowAction(productId: string): Promise<VendorActionState> {
  const ctx = await requireVendorContext();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const product = await prisma.product.findFirst({
    where: { id: productId, vendorId: ctx.vendor.id },
    select: { id: true, status: true, category: { select: { path: true } } },
  });
  if (!product) {
    return { ok: false, error: "Product not found or unauthorized." };
  }
  if (product.status === "REMOVED") {
    logger.warn("vendor_publish_removed_blocked", {
      vendorId: ctx.vendor.id,
      productId: product.id,
    });
    return {
      ok: false,
      error: "This listing was removed by moderation and cannot be re-published.",
    };
  }

  const updated = await prisma.product.updateMany({
    where: { id: product.id, vendorId: ctx.vendor.id, status: { not: "REMOVED" } },
    data: { status: "PUBLISHED" },
  });
  if (updated.count === 0) {
    return { ok: false, error: "Publish failed: the listing is no longer publishable." };
  }

  invalidateProductCaches(product.id, ctx.vendor.slug, product.category.path);
  revalidatePath("/vendor/products");
  logger.info("vendor_product_published_now", {
    vendorId: ctx.vendor.id,
    productId: product.id,
  });

  return { ok: true, message: "Published and revalidated live!" };
}

export async function deleteProductAction(productId: string): Promise<VendorActionState> {
  const ctx = await requireVendorContext();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const product = await prisma.product.findFirst({
    where: { id: productId, vendorId: ctx.vendor.id },
    select: {
      id: true,
      category: { select: { path: true } },
      _count: { select: { orderItems: true } },
    },
  });
  if (!product) {
    return { ok: false, error: "Product not found or unauthorized." };
  }

  if (product._count.orderItems > 0) {
    // Preserve historical order references by soft-removing instead of failing FK RESTRICT
    await prisma.product.update({
      where: { id: product.id },
      data: { status: "REMOVED", stock: 0 },
    });
  } else {
    await prisma.product.delete({ where: { id: product.id } });
  }

  invalidateProductCaches(product.id, ctx.vendor.slug, product.category.path);
  revalidatePath("/vendor/products");
  logger.info("vendor_product_deleted", { vendorId: ctx.vendor.id, productId });

  return { ok: true, message: "Product removed from the marketplace." };
}

export async function updateVendorProfileAction(
  _prevState: VendorActionState,
  formData: FormData,
): Promise<VendorActionState> {
  const ctx = await requireVendorContext();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = vendorProfileSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix your profile details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  await prisma.vendor.update({
    where: { id: ctx.vendor.id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
    },
  });

  revalidateTag(CACHE_TAGS.vendors);
  revalidateTag(CACHE_TAGS.vendor(ctx.vendor.slug));
  revalidatePath(`/vendors/${ctx.vendor.slug}`);
  revalidatePath("/vendor/dashboard");
  return { ok: true, message: "Storefront profile updated." };
}

export async function updateVendorOrderStatusAction(
  orderId: string,
  status: "RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED",
): Promise<VendorActionState> {
  const ctx = await requireVendorContext();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = orderStatusUpdateSchema.safeParse({ orderId, status });
  if (!parsed.success) {
    return { ok: false, error: "Invalid status update." };
  }

  const target = parsed.data.status as OrderStatus;

  // Ownership check: order must contain at least one product belonging to this vendor
  const order = await prisma.order.findFirst({
    where: {
      id: parsed.data.orderId,
      items: { some: { product: { vendorId: ctx.vendor.id } } },
    },
    select: {
      id: true,
      status: true,
      items: {
        where: { product: { vendorId: ctx.vendor.id } },
        select: { productId: true, quantity: true },
      },
    },
  });

  if (!order) {
    return { ok: false, error: "Order not found or not assigned to your store." };
  }

  // Pre-check the transition map against the snapshot status for a fast, clear error
  if (!isTransitionAllowed(order.status as OrderStatus, target)) {
    logger.warn("vendor_order_transition_rejected", {
      vendorId: ctx.vendor.id,
      orderId: order.id,
      from: order.status,
      to: target,
    });
    return {
      ok: false,
      error: `Invalid status change: an order that is ${order.status.toLowerCase()} cannot move to ${target.toLowerCase()}.`,
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Re-check status under a row lock so concurrent vendor updates cannot both
      // act on stale snapshots (e.g. double-cancel restoring stock twice).
      const locked = await tx.$queryRaw<Array<{ id: string; status: string }>>`
        SELECT id, status FROM orders WHERE id = ${order.id} FOR UPDATE
      `;
      const lockedStatus = locked[0]?.status as OrderStatus | undefined;
      if (!lockedStatus || !isTransitionAllowed(lockedStatus, target)) {
        throw new Error(
          `Order status changed concurrently; transition ${lockedStatus ?? "unknown"} -> ${target} is not allowed.`,
        );
      }

      await tx.order.update({
        where: { id: order.id },
        data: { status: target },
      });

      // Restore stock exactly once: only when the locked pre-state was holding stock
      // and the target is CANCELLED. Terminal CANCELLED rows can never re-enter.
      if (restoresStockOnTransition(lockedStatus, target)) {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
    });
  } catch (err) {
    logger.warn("vendor_order_status_update_failed", {
      vendorId: ctx.vendor.id,
      orderId: order.id,
      target,
      error: err instanceof Error ? err.message : "unknown_error",
    });
    return {
      ok: false,
      error: "Could not update the order because its status changed. Refresh and try again.",
    };
  }

  for (const item of order.items) {
    revalidateTag(CACHE_TAGS.product(item.productId));
  }
  revalidateTag(CACHE_TAGS.products);
  revalidatePath("/vendor/orders");
  revalidatePath("/vendor/dashboard");
  revalidatePath(`/account/orders/${order.id}`);

  logger.info("vendor_order_status_updated", {
    vendorId: ctx.vendor.id,
    orderId: order.id,
    from: order.status,
    to: target,
  });

  return { ok: true, message: `Order marked as ${target}.` };
}
