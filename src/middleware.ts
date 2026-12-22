import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

const PROTECTED_PREFIXES = ["/account", "/vendor", "/admin"];

/**
 * First-line request-time route protection (M3.2 Layer 1).
 * Redirects unauthenticated visitors from protected segments to /login?next=<path>.
 * Note: Every protected Server Component, Server Action, and Route Handler also
 * enforces full DB-backed role and ownership authorization (Layer 2).
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    // Coarse role check at edge; exact DB state re-checked server-side
    if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/account", request.url));
    }
    if (
      pathname.startsWith("/vendor") &&
      session.role !== "VENDOR" &&
      session.role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/account", request.url));
    }
  }

  const response = NextResponse.next();
  response.headers.set("x-request-pathname", pathname);
  return response;
}

export const config = {
  matcher: [
    "/account/:path*",
    "/vendor/:path*",
    "/admin/:path*",
  ],
};
