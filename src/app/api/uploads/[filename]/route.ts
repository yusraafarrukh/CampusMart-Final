import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const SAFE_FILENAME = /^[a-f0-9-]+\.(jpg|jpeg|png|webp)$/i;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;

  return withTiming(
    "api_serve_upload",
    { method: "GET", route: "/api/uploads/[filename]", filename },
    async () => {
      if (!SAFE_FILENAME.test(filename)) {
        return NextResponse.json({ ok: false, error: "Invalid filename." }, { status: 400 });
      }

      const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "storage/uploads");
      const fullPath = path.resolve(uploadDir, path.basename(filename));
      if (!fullPath.startsWith(uploadDir)) {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }

      try {
        const data = await readFile(fullPath);
        const ext = path.extname(filename).toLowerCase();
        return new NextResponse(new Uint8Array(data), {
          status: 200,
          headers: {
            "Content-Type": MIME_BY_EXT[ext] ?? "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      } catch {
        return NextResponse.json({ ok: false, error: "Image not found." }, { status: 404 });
      }
    },
  );
}
