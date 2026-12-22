import { timingSafeEqual } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { revalidateRequestSchema } from "@/lib/validation";
import { logger, withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

function isSecretValid(provided: string | null, expected: string | undefined): boolean {
  if (!provided || !expected || expected.length < 8) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  return withTiming("api_revalidate", { method: "POST", route: "/api/revalidate" }, async () => {
  const secret = process.env.REVALIDATE_SECRET;
  const provided =
    request.headers.get("x-revalidate-secret") ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    null;

  if (!isSecretValid(provided, secret)) {
    logger.warn("api_revalidate_unauthorized", {
      hasHeader: Boolean(provided),
    });
    return NextResponse.json(
      { ok: false, error: "Unauthorized: invalid revalidation secret." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = revalidateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const tagsToRevalidate = [
    ...(parsed.data.tag ? [parsed.data.tag] : []),
    ...(parsed.data.tags ?? []),
  ];

  if (tagsToRevalidate.length === 0 && !parsed.data.path) {
    return NextResponse.json(
      { ok: false, error: "Provide at least one `tag`, `tags`, or `path`." },
      { status: 400 },
    );
  }

  for (const tag of tagsToRevalidate) {
    revalidateTag(tag);
  }
  if (parsed.data.path) {
    revalidatePath(parsed.data.path);
  }

  logger.info("api_revalidate_success", {
    tags: tagsToRevalidate,
    path: parsed.data.path ?? null,
  });

  return NextResponse.json({
    ok: true,
    revalidated: {
      tags: tagsToRevalidate,
      path: parsed.data.path ?? null,
    },
    timestamp: new Date().toISOString(),
  });
  });
}
