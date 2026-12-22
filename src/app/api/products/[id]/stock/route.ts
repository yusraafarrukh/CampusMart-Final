import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Uncached live stock endpoint polled by the CSR StockBadge Client Component.
 * Keeps the surrounding /products/[id] page static/ISR while stock stays real-time.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const start = Date.now();
  const { id } = await context.params;

  if (!id || id.length > 64) {
    return NextResponse.json(
      { ok: false, error: "Invalid product ID." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        stock: true,
        status: true,
        priceCents: true,
        updatedAt: true,
      },
    });

    if (!product || product.status === "REMOVED") {
      return NextResponse.json(
        { ok: false, error: "Product not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: {
          id: product.id,
          stock: product.stock,
          status: product.status,
          inStock: product.stock > 0 && product.status === "PUBLISHED",
          priceCents: product.priceCents,
          updatedAt: product.updatedAt.toISOString(),
          checkedAt: new Date().toISOString(),
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Response-Time-Ms": String(Date.now() - start),
        },
      },
    );
  } catch (err) {
    logger.error("api_stock_error", {
      productId: id,
      error: err instanceof Error ? err.message : "unknown_error",
    });
    return NextResponse.json(
      { ok: false, error: "Unable to check stock." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
