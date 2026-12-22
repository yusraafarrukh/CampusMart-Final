import { prisma } from "@/lib/prisma";

/**
 * Private dynamic queries for authenticated areas.
 * Never wrapped in unstable_cache so personalized data is never shared across users.
 */

export async function getBuyerAccountSummary(userId: string) {
  const [orderCount, activeReservations, wishlistCount, reviewCount, recentOrders] =
    await Promise.all([
      prisma.order.count({ where: { buyerId: userId } }),
      prisma.order.count({
        where: { buyerId: userId, status: { in: ["RESERVED", "CONFIRMED"] } },
      }),
      prisma.wishlistItem.count({ where: { userId } }),
      prisma.review.count({ where: { userId } }),
      prisma.order.findMany({
        where: { buyerId: userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          status: true,
          totalCents: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              quantity: true,
              unitPriceCents: true,
              product: { select: { id: true, title: true } },
            },
          },
        },
      }),
    ]);

  return { orderCount, activeReservations, wishlistCount, reviewCount, recentOrders };
}

export async function getBuyerOrders(userId: string) {
  return prisma.order.findMany({
    where: { buyerId: userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      totalCents: true,
      notes: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          quantity: true,
          unitPriceCents: true,
          product: {
            select: {
              id: true,
              title: true,
              vendor: { select: { name: true, slug: true } },
              images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
            },
          },
        },
      },
    },
  });
}

export async function getBuyerOrderById(userId: string, orderId: string) {
  // Strict ownership scoping: query filters by BOTH id AND buyerId
  return prisma.order.findFirst({
    where: { id: orderId, buyerId: userId },
    select: {
      id: true,
      buyerId: true,
      status: true,
      totalCents: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
      items: {
        select: {
          id: true,
          quantity: true,
          unitPriceCents: true,
          product: {
            select: {
              id: true,
              title: true,
              vendor: { select: { name: true, slug: true } },
              images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
            },
          },
        },
      },
    },
  });
}

export async function getBuyerWishlist(userId: string) {
  return prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      product: {
        select: {
          id: true,
          title: true,
          priceCents: true,
          stock: true,
          status: true,
          vendor: { select: { name: true, slug: true } },
          category: { select: { name: true, path: true } },
          images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
        },
      },
    },
  });
}

export async function getVendorDashboardData(vendorId: string) {
  const [totalProducts, publishedProducts, lowStockProducts, recentOrders, revenueAgg] =
    await Promise.all([
      prisma.product.count({ where: { vendorId, status: { not: "REMOVED" } } }),
      prisma.product.count({ where: { vendorId, status: "PUBLISHED" } }),
      prisma.product.count({
        where: { vendorId, status: "PUBLISHED", stock: { lte: 3 } },
      }),
      prisma.order.findMany({
        where: { items: { some: { product: { vendorId } } } },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          status: true,
          totalCents: true,
          createdAt: true,
          buyer: { select: { name: true, email: true } },
          items: {
            where: { product: { vendorId } },
            select: {
              quantity: true,
              unitPriceCents: true,
              product: { select: { id: true, title: true } },
            },
          },
        },
      }),
      prisma.orderItem.findMany({
        where: {
          product: { vendorId },
          order: { status: { in: ["CONFIRMED", "COMPLETED"] } },
        },
        select: { unitPriceCents: true, quantity: true },
      }),
    ]);

  const totalRevenueCents = revenueAgg.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );
  const unitsSold = revenueAgg.reduce((sum, item) => sum + item.quantity, 0);

  return {
    totalProducts,
    publishedProducts,
    lowStockProducts,
    totalRevenueCents,
    unitsSold,
    recentOrders,
  };
}

export async function getVendorProducts(vendorId: string) {
  return prisma.product.findMany({
    where: { vendorId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      priceCents: true,
      stock: true,
      status: true,
      isFeatured: true,
      updatedAt: true,
      category: { select: { id: true, name: true, path: true } },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
      _count: { select: { orderItems: true, reviews: true } },
    },
  });
}

export async function getVendorProductById(vendorId: string, productId: string) {
  return prisma.product.findFirst({
    where: { id: productId, vendorId },
    select: {
      id: true,
      title: true,
      description: true,
      priceCents: true,
      stock: true,
      status: true,
      isFeatured: true,
      categoryId: true,
      images: {
        orderBy: { position: "asc" },
        select: { id: true, url: true, alt: true, position: true },
      },
    },
  });
}

export async function getVendorOrders(vendorId: string) {
  return prisma.order.findMany({
    where: { items: { some: { product: { vendorId } } } },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      status: true,
      totalCents: true,
      notes: true,
      createdAt: true,
      buyer: { select: { id: true, name: true, email: true } },
      items: {
        where: { product: { vendorId } },
        select: {
          id: true,
          quantity: true,
          unitPriceCents: true,
          product: { select: { id: true, title: true } },
        },
      },
    },
  });
}

export async function getAdminOverview() {
  const [
    totalUsers,
    totalVendors,
    pendingVendors,
    approvedVendors,
    suspendedVendors,
    totalProducts,
    publishedProducts,
    totalOrders,
    totalReviews,
    recentProducts,
    recentReviews,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.vendor.count(),
    prisma.vendor.count({ where: { status: "PENDING" } }),
    prisma.vendor.count({ where: { status: "APPROVED" } }),
    prisma.vendor.count({ where: { status: "SUSPENDED" } }),
    prisma.product.count(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.order.count(),
    prisma.review.count(),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        title: true,
        priceCents: true,
        stock: true,
        status: true,
        createdAt: true,
        vendor: { select: { name: true, slug: true } },
        category: { select: { name: true } },
      },
    }),
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        rating: true,
        body: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
        product: { select: { id: true, title: true } },
      },
    }),
  ]);

  const gmvAgg = await prisma.order.aggregate({
    where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
    _sum: { totalCents: true },
  });

  return {
    totalUsers,
    totalVendors,
    pendingVendors,
    approvedVendors,
    suspendedVendors,
    totalProducts,
    publishedProducts,
    totalOrders,
    totalReviews,
    gmvCents: gmvAgg._sum.totalCents ?? 0,
    recentProducts,
    recentReviews,
  };
}

export async function getAdminVendors() {
  return prisma.vendor.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      status: true,
      createdAt: true,
      owner: { select: { name: true, email: true } },
      _count: { select: { products: true } },
    },
  });
}

export async function getAdminReports() {
  const [ordersByStatus, vendorsByStatus, productsByStatus, topCategoriesRaw, recentOrders] =
    await Promise.all([
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
        _sum: { totalCents: true },
      }),
      prisma.vendor.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.product.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.category.findMany({
        where: { parentId: null },
        select: {
          name: true,
          path: true,
          _count: { select: { products: true } },
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          status: true,
          totalCents: true,
          createdAt: true,
          buyer: { select: { name: true, email: true } },
        },
      }),
    ]);

  return {
    ordersByStatus,
    vendorsByStatus,
    productsByStatus,
    topCategoriesRaw,
    recentOrders,
  };
}

export async function canUserReviewProduct(userId: string, productId: string) {
  const [existingReview, completedOrder] = await Promise.all([
    prisma.review.findUnique({
      where: { productId_userId: { productId, userId } },
      select: { id: true },
    }),
    prisma.order.findFirst({
      where: {
        buyerId: userId,
        status: "COMPLETED",
        items: { some: { productId } },
      },
      select: { id: true },
    }),
  ]);

  return {
    hasReviewed: Boolean(existingReview),
    hasCompletedOrder: Boolean(completedOrder),
    canReview: Boolean(completedOrder) && !existingReview,
  };
}
