import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";
import { getAllCategories, queryCatalogueProducts } from "@/lib/queries/marketplace";
import { ProductCard } from "@/components/products/product-card";
import { FilterSidebar } from "@/components/products/filter-sidebar";
import { EmptyState } from "@/components/ui/empty-state";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {params.q ? `Results for “${params.q}”` : "Campus Catalogue"}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Showing {catalogue.items.length} of{" "}
            <strong className="text-slate-900">
              {catalogue.totalCount.toLocaleString()}
            </strong>{" "}
            published listings
            {params.category ? ` in ${params.category}` : ""}.
          </p>
        </div>

        {(params.q || params.category || typeof params.min === "number" || typeof params.max === "number" || inStock) && (
          <Link
            href="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Clear all filters
          </Link>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <Suspense fallback={<div className="hidden lg:block w-64 h-96 rounded-2xl cm-skeleton" />}>
          <FilterSidebar categories={categories} />
        </Suspense>

        <div className="flex-1 min-w-0 space-y-8">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {catalogue.items.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 3}
                  />
                ))}
              </div>

              {/* Pagination controls (supports both numbered pages & keyset cursor Next) */}
              <nav
                aria-label="Catalogue pagination"
                className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6"
              >
                <p className="text-xs text-slate-600">
                  Page <span className="font-semibold text-slate-900">{catalogue.page}</span> of{" "}
                  <span className="font-semibold text-slate-900">{catalogue.totalPages}</span>
                </p>

                <div className="flex items-center gap-2">
                  {catalogue.page > 1 && !params.cursor && (
                    <Link
                      href={buildPageHref(catalogue.page - 1)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      ← Previous
                    </Link>
                  )}
                  {params.cursor && (
                    <Link
                      href={buildPageHref(1)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      ↺ Back to first page
                    </Link>
                  )}
                  {catalogue.hasMore && catalogue.nextCursor && (
                    <Link
                      href={buildPageHref(catalogue.page + 1, catalogue.nextCursor)}
                      className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Next page →
                    </Link>
                  )}
                </div>
              </nav>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
