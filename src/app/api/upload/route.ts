import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getCurrentUser } from "@/lib/auth";
import { logger, withTiming } from "@/lib/logger";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB per image
const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function hasValidMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

/**
 * Vendor image upload (M3.6).
 *
 * Production: images are stored in Vercel Blob when BLOB_READ_WRITE_TOKEN is
 * present, returning a durable public URL on *.public.blob.vercel-storage.com.
 * Local development (no token) keeps the original disk fallback under
 * UPLOAD_DIR, served by GET /api/uploads/[filename].
 *
 * Every guard is enforced before any storage write, identically for both
 * backends: authenticated vendor/admin role, multipart body, MIME allowlist,
 * 1 byte–2 MB size bound, and magic-byte verification of the actual bytes.
 * The five-image-per-product cap is enforced by product validation, which now
 * accepts only allowlisted local/unsplash/blob image URLs.
 */
export async function POST(request: NextRequest) {
  return withTiming("api_upload_image", { method: "POST", route: "/api/upload" }, async () => {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "VENDOR" && user.role !== "ADMIN") {
    return NextResponse.json({ ok: false, error: "Vendor access required." }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "No image file provided." }, { status: 400 });
  }

  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { ok: false, error: "Unsupported file type. Upload JPEG, PNG, or WebP images only." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Image must be between 1 byte and 2 MB." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { ok: false, error: "File content does not match the declared image format." },
      { status: 400 },
    );
  }

  const safeName = `${randomUUID()}.${ext}`;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

  // Production path: durable object storage with immutable cache headers.
  if (blobToken) {
    const blob = await put(safeName, buffer, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: true,
      cacheControlMaxAge: 31536000,
    });

    logger.info("upload_image_blob_saved", {
      userId: user.id,
      filename: safeName,
      blobUrl: blob.url,
      sizeBytes: buffer.length,
      mime: file.type,
    });

    return NextResponse.json(
      {
        ok: true,
        url: blob.url,
        filename: safeName,
        sizeBytes: buffer.length,
      },
      { status: 201 },
    );
  }

  // Development fallback: local disk write served by /api/uploads/[filename].
  const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "storage/uploads");
  await mkdir(uploadDir, { recursive: true });

  const targetPath = path.join(uploadDir, safeName);
  await writeFile(targetPath, buffer, { flag: "wx" });

  logger.info("upload_image_saved", {
    userId: user.id,
    filename: safeName,
    sizeBytes: buffer.length,
    mime: file.type,
  });

  return NextResponse.json(
    {
      ok: true,
      url: `/api/uploads/${safeName}`,
      filename: safeName,
      sizeBytes: buffer.length,
    },
    { status: 201 },
  );
  });
}
