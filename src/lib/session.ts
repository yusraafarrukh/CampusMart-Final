export type SessionRole = "BUYER" | "VENDOR" | "ADMIN";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: SessionRole;
  exp: number;
}

export const SESSION_COOKIE_NAME = "cm_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretBytes(): Uint8Array {
  const secret = process.env.AUTH_SECRET;

  if (process.env.NODE_ENV === "production") {
    // Production must always run with a strong, explicitly provisioned secret;
    // there is deliberately no fallback path in production.
    if (!secret || secret.length < 32) {
      throw new Error(
        "AUTH_SECRET environment variable must be set in production with at least 32 characters (generate with: openssl rand -base64 32).",
      );
    }
    return new TextEncoder().encode(secret);
  }

  if (!secret || secret.length < 16) {
    return new TextEncoder().encode("campusmart-dev-fallback-secret-do-not-use-in-prod");
  }
  return new TextEncoder().encode(secret);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    Math.ceil(input.length / 4) * 4,
    "=",
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey() {
  const raw = getSecretBytes();
  return crypto.subtle.importKey(
    "raw",
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/**
 * Creates a compact HMAC-SHA256 signed session token compatible with both
 * Edge Runtime (middleware) and Node.js Runtime (Server Components / Route Handlers).
 */
export async function signSessionToken(
  data: Omit<SessionPayload, "exp">,
): Promise<string> {
  const payload: SessionPayload = {
    ...data,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const payloadJson = JSON.stringify(payload);
  const payloadB64 = bytesToBase64Url(new TextEncoder().encode(payloadJson));
  const key = await importHmacKey();
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64),
  );
  const sigB64 = bytesToBase64Url(new Uint8Array(sig));
  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const key = await importHmacKey();
    const sigBytes = base64UrlToBytes(sigB64);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
      new TextEncoder().encode(payloadB64),
    );
    if (!isValid) return null;

    const decoded = new TextDecoder().decode(base64UrlToBytes(payloadB64));
    const parsed = JSON.parse(decoded) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.userId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.role !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
