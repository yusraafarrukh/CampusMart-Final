import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS, REVALIDATE_SECONDS } from "@/lib/cache-tags";

export interface ProductCardDTO {
  id: string;
  title: string;
  priceCents: number;
  stock: number;
  isFeatured: boolean;
  createdAt: string;
  imageUrl: string;
  imageAlt: string;
  vendor: {
    id: string;
    name: string;
    slug: string;
  };
  category: {
    id: string;
    name: string;
    path: string;
  };
  avgRating: number;
  reviewCount: number;
}

/**
 * Helper to batch-fetch average ratings for a page of product IDs in a single
 * GROUP BY query, avoiding the N+1 query pattern.
 */
async function attachRatings(
  products: Array<{
    id: string;
    title: string;
    priceCents: number;
    stock: number;
    isFeatured: boolean;
    createdAt: Date;
    vendor: { id: string; name: string; slug: string };
    category: { id: string; name: string; path: string };
    images: Array<{ url: string; alt: string }>;
  }>,
): Promise<ProductCardDTO[]> {
  if (products.length === 0) return [];
  const ids = products.map((p) => p.id);

  const ratingRows = await prisma.review.groupBy({
    by: ["productId"],
    where: { productId: { in: ids } },
    _avg: { rating: true },
    _count: { rating: true },
  });

  const ratingMap = new Map<string, { avg: number; count: number }>();
  for (const row of ratingRows) {
    ratingMap.set(row.productId, {
      avg: row._avg.rating ? Math.round(row._avg.rating * 10) / 10 : 0,
      count: row._count.rating,
    });
  }

  return products.map((p) => {
    const r = ratingMap.get(p.id) ?? { avg: 0, count: 0 };
    const firstImg = p.images[0];
    return {
      id: p.id,
      title: p.title,
      priceCents: p.priceCents,
      stock: p.stock,
      isFeatured: p.isFeatured,
      createdAt: p.createdAt.toISOString(),
      imageUrl: firstImg?.url ?? "/images/cat-books.svg",
      imageAlt: firstImg?.alt || p.title,
      vendor: p.vendor,
      category: p.category,
      avgRating: r.avg,
      reviewCount: r.count,
    };
  });
}

const PRODUCT_CARD_SELECT = {
  id: true,
  title: true,
  priceCents: true,
  stock: true,
  isFeatured: true,
  createdAt: true,
  vendor: { select: { id: true, name: true, slug: true } },
  category: { select: { id: true, name: true, path: true } },
  images: {
    orderBy: { position: "asc" as const },
    take: 1,
    select: { url: true, alt: true },
  },
};

export const getHomePageData = unstable_cache(
  async () => {
    const [
      featuredRaw,
      recentRaw,
      topCategories,
      popularVendors,
      totalProducts,
      totalVendors,
      totalOrders,
      totalUsers,
    ] = await Promise.all([
      prisma.product.findMany({
        where: { status: "PUBLISHED", isFeatured: true, vendor: { status: "APPROVED" } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 8,
        select: PRODUCT_CARD_SELECT,
      }),
      prisma.product.findMany({
        where: { status: "PUBLISHED", vendor: { status: "APPROVED" } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 8,
        select: PRODUCT_CARD_SELECT,
      }),
      prisma.category.findMany({
        where: { parentId: null },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          path: true,
          description: true,
          _count: { select: { children: true, products: true } },
        },
      }),
      prisma.vendor.findMany({
        where: { status: "APPROVED" },
        orderBy: { products: { _count: "desc" } },
        take: 6,
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          _count: { select: { products: { where: { status: "PUBLISHED" } } } },
        },
      }),
      prisma.product.count({ where: { status: "PUBLISHED" } }),
      prisma.vendor.count({ where: { status: "APPROVED" } }),
      prisma.order.count(),
      prisma.user.count(),
    ]);

    const [featuredProducts, recentProducts] = await Promise.all([
      attachRatings(featuredRaw),
      attachRatings(recentRaw),
    ]);

    return {
      featuredProducts,
      recentProducts,
      topCategories,
      popularVendors,
      stats: { totalProducts, totalVendors, totalOrders, totalUsers },
    };
  },
  ["home-page-data"],
  {
    revalidate: REVALIDATE_SECONDS.home,
    tags: [CACHE_TAGS.products, CACHE_TAGS.vendors, CACHE_TAGS.categories, CACHE_TAGS.stats],
  },
);

export const getAllCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      orderBy: { path: "asc" },
      select: {
        id: true,
        parentId: true,
        slug: true,
        name: true,
        path: true,
        description: true,
      },
    });
  },
  ["all-categories"],
  { revalidate: REVALIDATE_SECONDS.category, tags: [CACHE_TAGS.categories] },
);

export const getTopLevelCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      where: { parentId: null },
      orderBy: { name: "asc" },
      select: { id: true, slug: true, name: true, path: true },
    });
  },
  ["top-level-categories"],
  { revalidate: REVALIDATE_SECONDS.category, tags: [CACHE_TAGS.categories] },
);

export interface CatalogueQueryOptions {
  q?: string;
  category?: string;
  minCents?: number;
  maxCents?: number;
  inStock?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "title_asc" | "popular";
  cursor?: string; // Base64-encoded JSON: { createdAt: string, id: string } for tuple pagination
  page?: number;
  limit?: number;
}

function buildProductWhere(opts: CatalogueQueryOptions): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {
    status: "PUBLISHED",
    vendor: { status: "APPROVED" },
  };

  if (opts.q && opts.q.trim().length > 0) {
    const q = opts.q.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  if (opts.category && opts.category.trim().length > 0) {
    const catPath = opts.category.trim().replace(/^\/+|\/+$/g, "");
    where.category = {
      OR: [{ path: catPath }, { path: { startsWith: `${catPath}/` } }],
    };
  }

  if (typeof opts.minCents === "number" || typeof opts.maxCents === "number") {
    where.priceCents = {};
    if (typeof opts.minCents === "number") where.priceCents.gte = opts.minCents;
    if (typeof opts.maxCents === "number") where.priceCents.lte = opts.maxCents;
  }

  if (opts.inStock) {
    where.stock = { gt: 0 };
  }

  return where;
}

function buildOrderBy(
  sort: CatalogueQueryOptions["sort"],
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ priceCents: "asc" }, { id: "asc" }];
    case "price_desc":
      return [{ priceCents: "desc" }, { id: "desc" }];
    case "title_asc":
      return [{ title: "asc" }, { id: "asc" }];
    case "popular":
      return [{ isFeatured: "desc" }, { orderItems: { _count: "desc" } }, { id: "desc" }];
    case "newest":
    default:
      return [{ createdAt: "desc" }, { id: "desc" }];
  }
}

/**
 * Fetches catalogue products using keyset (cursor) pagination for API/infinite lists
 * or bounded page offset for traditional numbered pages, with N+1 eliminated.
 *
 * Wrapped in unstable_cache keyed by the validated params so revalidateTag('products')
 * invalidates both /products and GET /api/products entries together. In cursor mode we
 * use composite keyset tuples — (created_at, id) for recency, (price_cents, id) for
 * price sorts, (title, id) for title sort — instead of Prisma's single-column id
 * cursor, so deep pages stay stable without offset drift. Sorts whose ordering is
 * not keyset-safe (popularity) fall back to numbered-page offsets.
 */
export async function queryCatalogueProducts(opts: CatalogueQueryOptions) {
  const cacheKey = JSON.stringify({
    q: opts.q,
    category: opts.category,
    minCents: opts.minCents,
    maxCents: opts.maxCents,
    inStock: opts.inStock,
    sort: opts.sort,
    cursor: opts.cursor,
    page: opts.page,
    limit: opts.limit,
  });

  return unstable_cache(
    async () => {
      const limit = Math.min(Math.max(opts.limit ?? 12, 1), 48);
      const where = buildProductWhere(opts);
      const sort = opts.sort ?? "newest";
      const orderBy = buildOrderBy(sort);

      // Decode the opaque cursor payload (base64 JSON) into a keyset tuple.
      let cursorTuple:
        | { createdAt: Date; id: string; priceCents: number; title: string }
        | undefined;
      if (opts.cursor) {
        try {
          const decoded = JSON.parse(Buffer.from(opts.cursor, "base64").toString("utf-8"));
          cursorTuple = {
            createdAt: new Date(decoded.createdAt),
            id: String(decoded.id ?? ""),
            priceCents: Number(decoded.priceCents ?? 0),
            title: String(decoded.title ?? ""),
          };
          if (Number.isNaN(cursorTuple.createdAt.getTime())) cursorTuple = undefined;
        } catch {
          cursorTuple = undefined;
        }
      }

      // Composite keyset predicate matching each sort's orderBy (including tiebreaker direction).
      let cursorFilter: Prisma.ProductWhereInput | undefined;
      if (cursorTuple) {
        if (sort === "newest") {
          cursorFilter = {
            OR: [
              { createdAt: { lt: cursorTuple.createdAt } },
              { createdAt: cursorTuple.createdAt, id: { lt: cursorTuple.id } },
            ],
          };
        } else if (sort === "price_asc") {
          cursorFilter = {
            OR: [
              { priceCents: { gt: cursorTuple.priceCents } },
              { priceCents: cursorTuple.priceCents, id: { gt: cursorTuple.id } },
            ],
          };
        } else if (sort === "price_desc") {
          cursorFilter = {
            OR: [
              { priceCents: { lt: cursorTuple.priceCents } },
              { priceCents: cursorTuple.priceCents, id: { lt: cursorTuple.id } },
            ],
          };
        } else if (sort === "title_asc") {
          cursorFilter = {
            OR: [
              { title: { gt: cursorTuple.title } },
              { title: cursorTuple.title, id: { gt: cursorTuple.id } },
            ],
          };
        }
        // sort === "popular" ranks by aggregate counts and is not keyset-safe: numbered-page
        // offsets are used instead, so no cursor predicate is applied for it.
      }

      const usingCursor = Boolean(cursorFilter);
      const page = Math.max(opts.page ?? 1, 1);

      const finalWhere: Prisma.ProductWhereInput = cursorFilter
        ? { AND: [where, cursorFilter] }
        : where;

      const [rows, totalCount] = await Promise.all([
        prisma.product.findMany({
          where: finalWhere,
          orderBy,
          take: limit + 1,
          ...(!usingCursor ? { skip: (page - 1) * limit } : {}),
          select: PRODUCT_CARD_SELECT,
        }),
        prisma.product.count({ where }),
      ]);

      const hasMore = rows.length > limit;
      const pageRows = hasMore ? rows.slice(0, limit) : rows;

      // Encode the next keyset tuple (all sort keys travel together so any sort can resume).
      const nextCursor =
        hasMore && pageRows.length > 0 && sort !== "popular"
          ? Buffer.from(
              JSON.stringify({
                createdAt: pageRows[pageRows.length - 1].createdAt.toISOString(),
                id: pageRows[pageRows.length - 1].id,
                priceCents: pageRows[pageRows.length - 1].priceCents,
                title: pageRows[pageRows.length - 1].title,
              }),
            ).toString("base64")
          : null;

      const items = await attachRatings(pageRows);

      return {
        items,
        totalCount,
        page,
        totalPages: Math.max(1, Math.ceil(totalCount / limit)),
        limit,
        hasMore,
        nextCursor,
      };
    },
    [`catalogue-query-${cacheKey}`],
    {
      revalidate: REVALIDATE_SECONDS.catalogue,
      tags: [CACHE_TAGS.products],
    },
  )();
}

export async function getProductById(id: string) {
  return unstable_cache(
    async () => {
      const product = await prisma.product.findUnique({
        where: { id },
        select: {
          id: true,
          title: true,
          description: true,
          priceCents: true,
          stock: true,
          status: true,
          isFeatured: true,
          createdAt: true,
          updatedAt: true,
          vendor: {
            select: {
              id: true,
              name: true,
              slug: true,
              description: true,
              status: true,
            },
          },
          category: {
            select: { id: true, name: true, slug: true, path: true },
          },
          images: {
            orderBy: { position: "asc" },
            select: { id: true, url: true, alt: true, position: true },
          },
        },
      });

      if (!product || product.status !== "PUBLISHED" || product.vendor.status !== "APPROVED") {
        return null;
      }

      const relatedRaw = await prisma.product.findMany({
        where: {
          status: "PUBLISHED",
          categoryId: product.category.id,
          id: { not: product.id },
          vendor: { status: "APPROVED" },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 4,
        select: PRODUCT_CARD_SELECT,
      });

      const relatedProducts = await attachRatings(relatedRaw);

      return {
        ...product,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
        relatedProducts,
      };
    },
    ["product-detail", id],
    {
      revalidate: REVALIDATE_SECONDS.product,
      tags: [CACHE_TAGS.products, CACHE_TAGS.product(id)],
    },
  )();
}

/**
 * Uncached/short-streamed product reviews loader designed for <Suspense> streaming
 * inside the ISR product detail page so reviews never block the main shell.
 */
export async function getProductReviews(productId: string) {
  const [reviews, agg] = await Promise.all([
    prisma.review.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        rating: true,
        body: true,
        createdAt: true,
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  return {
    reviews: reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
    averageRating: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : 0,
    totalCount: agg._count.rating,
  };
}

export const getPublicVendors = unstable_cache(
  async () => {
    const vendors = await prisma.vendor.findMany({
      where: { status: "APPROVED" },
      orderBy: { name: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            products: { where: { status: "PUBLISHED" } },
          },
        },
      },
    });
    return vendors.map((v) => ({ ...v, createdAt: v.createdAt.toISOString() }));
  },
  ["public-vendors"],
  { revalidate: REVALIDATE_SECONDS.vendors, tags: [CACHE_TAGS.vendors] },
);

export async function getVendorStorefront(slug: string) {
  return unstable_cache(
    async () => {
      const vendor = await prisma.vendor.findUnique({
        where: { slug },
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          status: true,
          createdAt: true,
          products: {
            where: { status: "PUBLISHED" },
            orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
            take: 48,
            select: PRODUCT_CARD_SELECT,
          },
        },
      });

      if (!vendor || vendor.status === "SUSPENDED") return null;
      const products = await attachRatings(vendor.products);

      return {
        id: vendor.id,
        slug: vendor.slug,
        name: vendor.name,
        description: vendor.description,
        status: vendor.status,
        createdAt: vendor.createdAt.toISOString(),
        products,
      };
    },
    ["vendor-storefront", slug],
    {
      revalidate: REVALIDATE_SECONDS.vendors,
      tags: [CACHE_TAGS.vendors, CACHE_TAGS.vendor(slug)],
    },
  )();
}

export async function getCategoryByPath(path: string) {
  return unstable_cache(
    async () => {
      const normalized = path.replace(/^\/+|\/+$/g, "");
      const category = await prisma.category.findUnique({
        where: { path: normalized },
        select: {
          id: true,
          slug: true,
          name: true,
          path: true,
          description: true,
          parent: { select: { id: true, name: true, path: true } },
          children: {
            orderBy: { name: "asc" },
            select: { id: true, name: true, slug: true, path: true },
          },
        },
      });
      if (!category) return null;

      const productsRaw = await prisma.product.findMany({
        where: {
          status: "PUBLISHED",
          vendor: { status: "APPROVED" },
          category: {
            OR: [
              { path: normalized },
              { path: { startsWith: `${normalized}/` } },
            ],
          },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 24,
        select: PRODUCT_CARD_SELECT,
      });

      const products = await attachRatings(productsRaw);
      const totalCount = await prisma.product.count({
        where: {
          status: "PUBLISHED",
          vendor: { status: "APPROVED" },
          category: {
            OR: [
              { path: normalized },
              { path: { startsWith: `${normalized}/` } },
            ],
          },
        },
      });

      return { category, products, totalCount };
    },
    ["category-by-path", path],
    {
      revalidate: REVALIDATE_SECONDS.category,
      tags: [CACHE_TAGS.categories, CACHE_TAGS.category(path), CACHE_TAGS.products],
    },
  )();
}
