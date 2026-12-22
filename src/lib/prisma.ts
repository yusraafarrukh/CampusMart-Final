import { PrismaClient } from "@prisma/client";
import { logger } from "./logger";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const SLOW_QUERY_THRESHOLD_MS = 100;

function createPrismaClient() {
  const client = new PrismaClient({
    log: [
      { emit: "event", level: "query" },
      { emit: "stdout", level: "error" },
      { emit: "stdout", level: "warn" },
    ],
  });

  client.$on("query", (e) => {
    if (e.duration >= SLOW_QUERY_THRESHOLD_MS) {
      logger.warn("slow_query", {
        durationMs: e.duration,
        query: e.query.slice(0, 400),
      });
    }
  });

  return client;
}

/**
 * Singleton PrismaClient instance reused across Next.js hot reloads
 * in development and lambda invocations in serverless environments.
 * Runtime connection pool limit is configured via DATABASE_URL (?connection_limit=N).
 */
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
