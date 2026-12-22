/**
 * Format integer minor currency units (cents) into a human-readable currency string.
 * Avoids floating-point arithmetic bugs for all price displays.
 */
export function formatPriceCents(cents: number, currency = "USD"): string {
  const safeCents = Number.isFinite(cents) ? Math.trunc(cents) : 0;
  const amount = safeCents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Parse a decimal price string from a form input (e.g. "24.99") into integer cents.
 * Returns null if invalid or negative.
 */
export function parsePriceToCents(raw: string | number): number | null {
  const text = String(raw).trim().replace(/[$,\s]/g, "");
  if (!text || !/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const [wholePart, fracPart = ""] = text.split(".");
  const whole = Number.parseInt(wholePart, 10);
  const frac = Number.parseInt(fracPart.padEnd(2, "0"), 10);
  if (!Number.isSafeInteger(whole) || !Number.isSafeInteger(frac)) return null;
  const total = whole * 100 + frac;
  if (!Number.isSafeInteger(total) || total < 0 || total > 100_000_000) return null;
  return total;
}

/**
 * Compute order line total strictly using integer arithmetic.
 */
export function calculateLineTotalCents(unitPriceCents: number, quantity: number): number {
  if (!Number.isInteger(unitPriceCents) || unitPriceCents < 0) {
    throw new Error("unitPriceCents must be a non-negative integer");
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("quantity must be a positive integer");
  }
  return unitPriceCents * quantity;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Validates that a redirect target (`next` query param) is a safe internal relative path.
 * Blocks open redirects such as https://evil.com, //evil.com, /\evil.com, javascript:.
 */
export function sanitizeNextPath(next: string | null | undefined, fallback = "/account"): string {
  if (!next || typeof next !== "string") return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed.includes("://") || trimmed.includes("\\")) return fallback;
  if (/[\r\n\t\0]/.test(trimmed)) return fallback;
  if (trimmed.startsWith("/login") || trimmed.startsWith("/register")) return fallback;
  return trimmed;
}

/**
 * Serialize a JSON-LD payload for `dangerouslySetInnerHTML` safely.
 * Escapes `<` (and `>` / line separators) so untrusted content such as a product
 * title containing `</script><script>alert(1)</script>` can never break out of
 * the inline JSON block and execute as markup. `JSON.stringify` output remains
 * valid JSON because \u003c is a legal escape inside JSON string literals.
 */
export function escapeJsonLd(payload: unknown): string {
  return JSON.stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
}

export function getOrderStatusLabel(status: string): string {
  switch (status) {
    case "RESERVED":
      return "Reserved";
    case "CONFIRMED":
      return "Confirmed";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function getVendorStatusLabel(status: string): string {
  switch (status) {
    case "PENDING":
      return "Pending Approval";
    case "APPROVED":
      return "Approved";
    case "SUSPENDED":
      return "Suspended";
    default:
      return status;
  }
}

export function getProductStatusLabel(status: string): string {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "PUBLISHED":
      return "Published";
    case "REMOVED":
      return "Removed";
    default:
      return status;
  }
}
