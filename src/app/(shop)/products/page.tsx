import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";
import { getAllCategories, queryCatalogueProducts } from "@/lib/queries/marketplace";
import { ProductCard } from "@/components/products/product-card";
import { FilterSidebar } from "@/components/products/filter-sidebar";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { catalogueSearchParamsSchema } from "@/lib/validation";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Product Catalogue",
  description:
    "Search and filter thousands of university textbooks, electronics, apparel, and campus services on CampusMart.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const parsed = catalogueSearchParamsSchema.safeParse({
    q: typeof raw.q === "string" ? raw.q : undefined,
    category: typeof raw.category === "string" ? raw.category : undefined,
    min: typeof raw.min === "string" && raw.min !== "" ? raw.min : undefined,
    max: typeof raw.max === "string" && raw.max !== "" ? raw.max : undefined,
    inStock: typeof raw.inStock === "string" ? raw.inStock : undefined,
    sort: typeof raw.sort === "string" ? raw.sort : "newest",
    page: typeof raw.page === "string" ? raw.page : "1",
    cursor: typeof raw.cursor === "string" ? raw.cursor : undefined,
  });

  const params = parsed.success
    ? parsed.data
    : { sort: "newest" as const, page: 1 };

  const minCents = typeof params.min === "number" ? Math.round(params.min * 100) : undefined;
  const maxCents = typeof params.max === "number" ? Math.round(params.max * 100) : undefined;
  const inStock = params.inStock === "1" || params.inStock === "true";

  const [catalogue, categories] = await Promise.all([
    queryCatalogueProducts({
      q: params.q,
      category: params.category,
      minCents,
      maxCents,
      inStock,
      sort: params.sort,
      page: params.page,
      cursor: params.cursor,
      limit: 12,
    }),
    getAllCategories(),
  ]);

  function buildPageHref(nextPage: number, cursor?: string | null) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.category) sp.set("category", params.category);
    if (typeof params.min === "number") sp.set("min", String(params.min));
    if (typeof params.max === "number") sp.set("max", String(params.max));
    if (inStock) sp.set("inStock", "1");
    if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
    if (cursor) {
      sp.set("cursor", cursor);
    } else if (nextPage > 1) {
      sp.set("page", String(nextPage));
    }
    const qs = sp.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  const hasFilters =
    Boolean(params.q) ||
    Boolean(params.category) ||
    typeof params.min === "number" ||
    typeof params.max === "number" ||
    inStock;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-subtle pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            {params.q ? `Results for “${params.q}”` : "Campus Catalogue"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Showing {catalogue.items.length} of{" "}
            <strong className="text-ink">{catalogue.totalCount.toLocaleString()}</strong>{" "}
            published listings{params.category ? ` in ${params.category}` : ""}.
          </p>
        </div>

        {hasFilters && (
          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800"
          >
            Clear all filters
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <Suspense
          fallback={<div className="hidden h-96 w-64 rounded-panel cm-skeleton lg:block" />}
        >
          <FilterSidebar categories={categories} />
        </Suspense>

        <div className="min-w-0 flex-1 space-y-8">
          {catalogue.items.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-6 w-6" aria-hidden="true" />}
              title="No matching listings found"
              description="Try loosening your price range, switching categories, or searching with fewer keywords."
              actionLabel="Browse all products"
              actionHref="/products"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {catalogue.items.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 3}
                  />
                ))}
              </div>

              <Pagination
                page={catalogue.page}
                totalPages={catalogue.totalPages}
                previous={
                  catalogue.page > 1 && !params.cursor
                    ? { href: buildPageHref(catalogue.page - 1), label: "Previous" }
                    : undefined
                }
                resetToFirst={
                  params.cursor ? { href: buildPageHref(1), label: "Back to first page" } : undefined
                }
                next={
                  catalogue.hasMore && catalogue.nextCursor
                    ? {
                        href: buildPageHref(catalogue.page + 1, catalogue.nextCursor),
                        label: "Next page",
                      }
                    : undefined
                }
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
