import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * Lightweight auth check endpoint for client-side components on ISR pages.
 * Returns a minimal user payload without forcing the parent page to render
 * dynamically; responses are never cached.
 */
export async function GET() {
  return withTiming("api_auth_me", { method: "GET", route: "/api/auth/me" }, async () => {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { ok: true, authenticated: false, user: null },
        {
          status: 200,
          headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
        },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        authenticated: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      },
    );
  });
}
