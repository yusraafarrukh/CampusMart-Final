import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return withTiming("api_health_check", { method: "GET", route: "/api/health" }, async () => {
    const dbStart = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      const dbLatencyMs = Date.now() - dbStart;

      return NextResponse.json(
        {
          ok: true,
          status: "healthy",
          service: "campusmart",
          database: {
            status: "connected",
            latencyMs: dbLatencyMs,
          },
          uptimeSeconds: Math.floor(process.uptime()),
          timestamp: new Date().toISOString(),
        },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        },
      );
    } catch {
      return NextResponse.json(
        {
          ok: false,
          status: "degraded",
          service: "campusmart",
          database: {
            status: "disconnected",
            latencyMs: Date.now() - dbStart,
          },
          timestamp: new Date().toISOString(),
        },
        {
          status: 503,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }
  });
}
