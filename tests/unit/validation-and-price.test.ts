import { describe, expect, it } from "vitest";
import {
  calculateLineTotalCents,
  formatPriceCents,
  parsePriceToCents,
  sanitizeNextPath,
  slugify,
} from "@/lib/format";
import {
  loginSchema,
  productFormSchema,
  registerSchema,
  reserveProductSchema,
  revalidateRequestSchema,
  reviewSchema,
} from "@/lib/validation";
import { signSessionToken, verifySessionToken } from "@/lib/session";

describe("Currency and integer minor-unit math", () => {
  it("formats integer cents cleanly as USD", () => {
    expect(formatPriceCents(0)).toBe("$0.00");
    expect(formatPriceCents(2499)).toBe("$24.99");
    expect(formatPriceCents(100000)).toBe("$1,000.00");
  });

  it("parses valid decimal prices to integer cents without float drift", () => {
    expect(parsePriceToCents("19.99")).toBe(1999);
    expect(parsePriceToCents("0.1")).toBe(10);
    expect(parsePriceToCents("25")).toBe(2500);
    expect(parsePriceToCents("$1,234.56")).toBe(123456);
  });

  it("rejects negative, malformed, or over-precision prices", () => {
    expect(parsePriceToCents("-5.00")).toBeNull();
    expect(parsePriceToCents("abc")).toBeNull();
    expect(parsePriceToCents("12.345")).toBeNull();
    expect(parsePriceToCents("")).toBeNull();
  });

  it("computes line totals strictly with integers", () => {
    expect(calculateLineTotalCents(1999, 3)).toBe(5997);
    expect(() => calculateLineTotalCents(19.99, 1)).toThrow();
    expect(() => calculateLineTotalCents(100, 0)).toThrow();
  });
});

describe("Open-redirect sanitizer (sanitizeNextPath)", () => {
  it("allows safe internal relative paths", () => {
    expect(sanitizeNextPath("/products/abc123")).toBe("/products/abc123");
    expect(sanitizeNextPath("/products?q=calculus&page=2")).toBe("/products?q=calculus&page=2");
    expect(sanitizeNextPath("/account/orders")).toBe("/account/orders");
  });

  it("blocks external URLs, protocol-relative URLs, backslashes, and auth loops", () => {
    expect(sanitizeNextPath("https://evil.com")).toBe("/account");
    expect(sanitizeNextPath("//evil.com/phish")).toBe("/account");
    expect(sanitizeNextPath("/\\evil.com")).toBe("/account");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/account");
    expect(sanitizeNextPath("/login?next=/admin")).toBe("/account");
    expect(sanitizeNextPath("/register")).toBe("/account");
    expect(sanitizeNextPath(null)).toBe("/account");
  });
});

describe("Slug generation", () => {
  it("creates clean URL slugs", () => {
    expect(slugify("CS Society Merch Desk!")).toBe("cs-society-merch-desk");
    expect(slugify("  Books &   Notes  ")).toBe("books-notes");
  });
});

describe("Zod validation schemas", () => {
  it("validates login credentials", () => {
    const ok = loginSchema.safeParse({ email: "BUYER@CampusMart.edu", password: "secret" });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.email).toBe("buyer@campusmart.edu");

    const bad = loginSchema.safeParse({ email: "not-an-email", password: "" });
    expect(bad.success).toBe(false);
  });

  it("enforces strong password rules on registration", () => {
    expect(
      registerSchema.safeParse({
        name: "Test Student",
        email: "new@campusmart.edu",
        password: "short",
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: "Test Student",
        email: "new@campusmart.edu",
        password: "onlylettersonly",
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: "Test Student",
        email: "new@campusmart.edu",
        password: "StrongPassword1",
        accountType: "BUYER",
      }).success,
    ).toBe(true);
  });

  it("validates product creation fields and rejects negative stock or price", () => {
    expect(
      productFormSchema.safeParse({
        title: "Calculus Textbook",
        description: "Great condition textbook with minimal highlights.",
        categoryId: "cat_123",
        price: "24.99",
        stock: 5,
        status: "PUBLISHED",
      }).success,
    ).toBe(true);

    expect(
      productFormSchema.safeParse({
        title: "Calculus Textbook",
        description: "Great condition textbook with minimal highlights.",
        categoryId: "cat_123",
        price: "0",
        stock: -2,
        status: "PUBLISHED",
      }).success,
    ).toBe(false);
  });

  it("validates reservation quantity bounds", () => {
    expect(reserveProductSchema.safeParse({ productId: "p1", quantity: 1 }).success).toBe(true);
    expect(reserveProductSchema.safeParse({ productId: "p1", quantity: 0 }).success).toBe(false);
    expect(reserveProductSchema.safeParse({ productId: "p1", quantity: 15 }).success).toBe(false);
  });

  it("validates reviews between 1 and 5 stars", () => {
    expect(
      reviewSchema.safeParse({
        productId: "p1",
        rating: 5,
        body: "Excellent condition and fast campus pickup!",
      }).success,
    ).toBe(true);
    expect(
      reviewSchema.safeParse({ productId: "p1", rating: 6, body: "Invalid stars" }).success,
    ).toBe(false);
  });

  it("validates revalidation paths must be relative", () => {
    expect(revalidateRequestSchema.safeParse({ tag: "products" }).success).toBe(true);
    expect(revalidateRequestSchema.safeParse({ path: "/products" }).success).toBe(true);
    expect(revalidateRequestSchema.safeParse({ path: "https://evil.com" }).success).toBe(false);
  });
});

describe("HMAC-SHA256 session tokens", () => {
  it("signs and verifies a valid session token", async () => {
    const token = await signSessionToken({
      userId: "user_1",
      email: "buyer@campusmart.edu",
      name: "Aisha",
      role: "BUYER",
    });
    const verified = await verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe("user_1");
    expect(verified?.role).toBe("BUYER");
  });

  it("rejects tampered tokens", async () => {
    const token = await signSessionToken({
      userId: "user_1",
      email: "buyer@campusmart.edu",
      name: "Aisha",
      role: "BUYER",
    });
    const [payload, sig] = token.split(".");
    const tampered = `${payload}a.${sig}`;
    expect(await verifySessionToken(tampered)).toBeNull();
    expect(await verifySessionToken("invalid.token")).toBeNull();
    expect(await verifySessionToken(undefined)).toBeNull();
  });
});
