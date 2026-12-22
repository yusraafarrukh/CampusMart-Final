import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { reserveProductCore } from "@/actions/marketplace";
import { statusForActionResult } from "@/lib/api-errors";
import { withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * JSON variant of the buyer reservation flow. It delegates to the exact same
 * atomic core as the Server Action (single conditional UPDATE inside a
 * transaction, vendor must be APPROVED), so no concurrency guarantee is
 * duplicated or weakened. Sold-out attempts surface HTTP 409.
 */
export async function POST(request: NextRequest) {
  return withTiming("api_orders_reserve", { method: "POST", route: "/api/orders/reserve" }, async () => {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    let body: { productId?: unknown; quantity?: unknown; notes?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON request body." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const productId = typeof body.productId === "string" ? body.productId : "";
    const quantity = Number(body.quantity ?? 1);
    const notes = typeof body.notes === "string" ? body.notes : undefined;

    const result = await reserveProductCore(user.id, { productId, quantity, notes });

    return NextResponse.json(
      result.ok
        ? { ok: true, orderId: result.orderId, message: result.message }
        : { ok: false, error: result.error },
      {
        status: statusForActionResult(result),
        headers: { "Cache-Control": "no-store" },
      },
    );
  });
}
