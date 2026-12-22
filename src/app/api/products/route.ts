import { NextRequest, NextResponse } from "next/server";
import { queryCatalogueProducts } from "@/lib/queries/marketplace";
import { logger, withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  return withTiming("api_products_search", { method: "GET", route: "/api/products" }, async () => {
    const q = searchParams.get("q")?.trim() || undefined;
    const category = searchParams.get("category")?.trim() || undefined;
    const cursor = searchParams.get("cursor")?.trim() || undefined;
    const sortParam = searchParams.get("sort") || "newest";
    const allowedSorts = ["newest", "price_asc", "price_desc", "title_asc", "popular"] as const;
    const sort = allowedSorts.includes(sortParam as (typeof allowedSorts)[number])
      ? (sortParam as (typeof allowedSorts)[number])
      : "newest";

    // Popular sort ranks by aggregate order counts and is not keyset-safe:
    // reject cursor requests loudly instead of silently returning page 1.
    if (cursor && sort === "popular") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Cursor pagination is not supported for sort=popular; paginate with the page parameter.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const minRaw = searchParams.get("min");
    const maxRaw = searchParams.get("max");
    const limitRaw = searchParams.get("limit");

    const minCents =
      minRaw && !Number.isNaN(Number(minRaw)) ? Math.max(0, Math.round(Number(minRaw) * 100)) : undefined;
    const maxCents =
      maxRaw && !Number.isNaN(Number(maxRaw)) ? Math.max(0, Math.round(Number(maxRaw) * 100)) : undefined;
    const limit =
      limitRaw && !Number.isNaN(Number(limitRaw))
        ? Math.min(Math.max(Math.trunc(Number(limitRaw)), 1), 48)
        : 12;

    try {
      const result = await queryCatalogueProducts({
        q,
        category,
        cursor,
        sort,
        minCents,
        maxCents,
        inStock: searchParams.get("inStock") === "1" || searchParams.get("inStock") === "true",
        limit,
      });

      return NextResponse.json(
        {
          ok: true,
          data: result.items,
          pagination: {
            totalCount: result.totalCount,
            limit: result.limit,
            hasMore: result.hasMore,
            nextCursor: result.nextCursor,
          },
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
          },
        },
      );
    } catch (err) {
      logger.error("api_products_error", {
        method: "GET",
        route: "/api/products",
        error: err instanceof Error ? err.message : "unknown_error",
      });
      return NextResponse.json(
        { ok: false, error: "Failed to load products." },
        { status: 500 },
      );
    }
  });
}
