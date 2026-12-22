/**
 * Centralized cache-tag registry used across unstable_cache, revalidateTag,
 * and POST /api/revalidate so cache invalidation stays precise and consistent.
 */
export const CACHE_TAGS = {
  products: "products",
  product: (id: string) => `product:${id}`,
  reviews: (productId: string) => `reviews:${productId}`,
  vendors: "vendors",
  vendor: (slug: string) => `vendor:${slug}`,
  categories: "categories",
  category: (path: string) => `category:${path}`,
  stats: "stats",
} as const;

export const REVALIDATE_SECONDS = {
  home: 60,
  vendors: 60,
  catalogue: 60,
  product: 60,
  category: 60,
} as const;
