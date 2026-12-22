import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { submitReviewCore } from "@/actions/marketplace";
import { statusForActionResult } from "@/lib/api-errors";
import { withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * JSON variant of the verified-review submission flow. Delegates to the same
 * core as the Server Action (completed-order eligibility + unique constraint),
 * so duplicate reviews surface HTTP 409 instead of a generic failure.
 */
export async function POST(request: NextRequest) {
  return withTiming("api_reviews_create", { method: "POST", route: "/api/reviews" }, async () => {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    let body: { productId?: unknown; rating?: unknown; body?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON request body." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const result = await submitReviewCore(user.id, {
      productId: typeof body.productId === "string" ? body.productId : "",
      rating: Number(body.rating),
      body: typeof body.body === "string" ? body.body : "",
    });

    return NextResponse.json(
      result.ok ? { ok: true, message: result.message } : { ok: false, error: result.error },
      {
        status: statusForActionResult(result),
        headers: { "Cache-Control": "no-store" },
      },
    );
  });
}
