import { NextRequest, NextResponse } from "next/server";
import { queryCatalogueProducts } from "@/lib/queries/marketplace";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const start = Date.now();
  const { searchParams } = request.nextUrl;

  const q = searchParams.get("q")?.trim() || undefined;
  const category = searchParams.get("category")?.trim() || undefined;
  const cursor = searchParams.get("cursor")?.trim() || undefined;
  const sortParam = searchParams.get("sort") || "newest";
  const allowedSorts = ["newest", "price_asc", "price_desc", "title_asc", "popular"] as const;
  const sort = allowedSorts.includes(sortParam as (typeof allowedSorts)[number])
    ? (sortParam as (typeof allowedSorts)[number])
    : "newest";

  const minRaw = searchParams.get("min");
  const maxRaw = searchParams.get("max");
  const limitRaw = searchParams.get("limit");

  const minCents = minRaw && !Number.isNaN(Number(minRaw)) ? Math.max(0, Math.round(Number(minRaw) * 100)) : undefined;
  const maxCents = maxRaw && !Number.isNaN(Number(maxRaw)) ? Math.max(0, Math.round(Number(maxRaw) * 100)) : undefined;
  const limit = limitRaw && !Number.isNaN(Number(limitRaw)) ? Math.min(Math.max(Math.trunc(Number(limitRaw)), 1), 48) : 12;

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

    const durationMs = Date.now() - start;
    logger.info("api_products_search", {
      q: q ?? null,
      category: category ?? null,
      hasCursor: Boolean(cursor),
      returned: result.items.length,
      durationMs,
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
          "X-Response-Time-Ms": String(durationMs),
        },
      },
    );
  } catch (err) {
    logger.error("api_products_error", {
      error: err instanceof Error ? err.message : "unknown_error",
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { ok: false, error: "Failed to load products." },
      { status: 500 },
    );
  }
}
