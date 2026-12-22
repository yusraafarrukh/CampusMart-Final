"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logger } from "@/lib/logger";
import { vendorModerationSchema } from "@/lib/validation";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/account");
  return user;
}

export async function updateVendorStatusAction(
  vendorId: string,
  status: "PENDING" | "APPROVED" | "SUSPENDED",
) {
  const admin = await requireAdmin();
  const parsed = vendorModerationSchema.safeParse({ vendorId, status });
  if (!parsed.success) {
    return { ok: false, error: "Invalid moderation request." };
  }

  const vendor = await prisma.vendor.update({
    where: { id: parsed.data.vendorId },
    data: { status: parsed.data.status },
    select: { id: true, slug: true, status: true },
  });

  revalidateTag(CACHE_TAGS.vendors);
  revalidateTag(CACHE_TAGS.vendor(vendor.slug));
  revalidateTag(CACHE_TAGS.products);
  revalidateTag(CACHE_TAGS.stats);
  revalidatePath("/admin");
  revalidatePath("/admin/vendors");
  revalidatePath("/vendors");
  revalidatePath(`/vendors/${vendor.slug}`);

  logger.info("admin_vendor_status_updated", {
    adminId: admin.id,
    vendorId: vendor.id,
    status: vendor.status,
  });

  return { ok: true, message: `Vendor status changed to ${vendor.status}.` };
}

export async function moderateProductStatusAction(
  productId: string,
  status: "PUBLISHED" | "DRAFT" | "REMOVED",
) {
  const admin = await requireAdmin();
  const product = await prisma.product.update({
    where: { id: productId },
    data: { status },
    select: { id: true, vendor: { select: { slug: true } } },
  });

  revalidateTag(CACHE_TAGS.products);
  revalidateTag(CACHE_TAGS.product(product.id));
  revalidateTag(CACHE_TAGS.vendor(product.vendor.slug));
  revalidateTag(CACHE_TAGS.stats);
  revalidatePath("/admin");
  revalidatePath("/products");
  revalidatePath(`/products/${product.id}`);

  logger.info("admin_product_moderated", {
    adminId: admin.id,
    productId,
    status,
  });

  return { ok: true, message: `Listing set to ${status}.` };
}

export async function deleteReviewAction(reviewId: string) {
  const admin = await requireAdmin();
  const deleted = await prisma.review.delete({
    where: { id: reviewId },
    select: { id: true, productId: true },
  });

  revalidateTag(CACHE_TAGS.reviews(deleted.productId));
  revalidateTag(CACHE_TAGS.product(deleted.productId));
  revalidatePath(`/products/${deleted.productId}`);
  revalidatePath("/admin");

  logger.info("admin_review_deleted", {
    adminId: admin.id,
    reviewId: deleted.id,
    productId: deleted.productId,
  });

  return { ok: true, message: "Review removed." };
}
