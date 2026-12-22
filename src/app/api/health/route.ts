import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - start;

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
  } catch (err) {
    const dbLatencyMs = Date.now() - start;
    logger.error("api_health_db_failure", {
      dbLatencyMs,
      error: err instanceof Error ? err.message : "unknown_error",
    });

    return NextResponse.json(
      {
        ok: false,
        status: "degraded",
        service: "campusmart",
        database: {
          status: "disconnected",
          latencyMs: dbLatencyMs,
        },
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
