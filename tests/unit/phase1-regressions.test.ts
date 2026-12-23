import { describe, expect, it } from "vitest";
import { escapeJsonLd } from "@/lib/format";
import {
  ORDER_STATUS_TRANSITIONS,
  isTransitionAllowed,
  restoresStockOnTransition,
} from "@/lib/order-transitions";
import { isAllowedProductImageUrl } from "@/lib/validation";
import { statusForActionResult, statusForError, parseUploadResponse } from "@/lib/api-errors";

describe("JSON-LD escaping (M4.3 XSS hardening)", () => {
  it("escapes angle brackets and Unicode line separators so script tags cannot break out of the inline block", () => {
    const hostile = {
      name: 'Calculus </script><script>alert("xss")</script>',
      description: "line\u2028separator\u2029payload",
    };
    const serialized = escapeJsonLd(hostile);

    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).not.toContain("\u2028");
    expect(serialized).not.toContain("\u2029");
    expect(serialized).toContain("\\u003c");
    expect(serialized).toContain("\\u003e");
    expect(serialized).toContain("script");
  });

  it("still parses back into the original payload because \\u escapes are JSON-legal", () => {
    const payload = {
      "@type": "Product",
      name: 'Embedded <b>markup</b> "quoted" title',
      price: "19.99",
    };
    const roundTrip = JSON.parse(escapeJsonLd(payload));
    expect(roundTrip).toEqual(payload);
  });

  it("handles empty and deeply nested payloads", () => {
    expect(escapeJsonLd({})).toBe("{}");
    const nested = escapeJsonLd({ a: { b: { c: ["<x>", 1, null] } } });
    expect(nested).not.toContain("<");
    expect(JSON.parse(nested).a.b.c[0]).toBe("<x>");
  });
});

describe("Order status transition map (M3.5)", () => {
  it("allows exactly the forward lifecycle edges plus cancellation from active states", () => {
    expect(ORDER_STATUS_TRANSITIONS.RESERVED).toEqual(["CONFIRMED", "CANCELLED"]);
    expect(ORDER_STATUS_TRANSITIONS.CONFIRMED).toEqual(["COMPLETED", "CANCELLED"]);
    expect(ORDER_STATUS_TRANSITIONS.COMPLETED).toEqual([]);
    expect(ORDER_STATUS_TRANSITIONS.CANCELLED).toEqual([]);
  });

  it("accepts every legal edge and rejects every illegal one", () => {
    const allowed: Array<["RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED", "RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED"]> = [
      ["RESERVED", "CONFIRMED"],
      ["RESERVED", "CANCELLED"],
      ["CONFIRMED", "COMPLETED"],
      ["CONFIRMED", "CANCELLED"],
    ];
    for (const [from, to] of allowed) {
      expect(isTransitionAllowed(from, to)).toBe(true);
    }

    const denied: Array<["RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED", "RESERVED" | "CONFIRMED" | "COMPLETED" | "CANCELLED"]> = [
      ["RESERVED", "COMPLETED"],
      ["RESERVED", "RESERVED"],
      ["CONFIRMED", "RESERVED"],
      ["COMPLETED", "RESERVED"],
      ["COMPLETED", "CANCELLED"],
      ["COMPLETED", "COMPLETED"],
      ["CANCELLED", "RESERVED"],
      ["CANCELLED", "CONFIRMED"],
      ["CANCELLED", "CANCELLED"],
    ];
    for (const [from, to] of denied) {
      expect(isTransitionAllowed(from, to)).toBe(false);
    }
  });

  it("restores stock only when cancelling out of an active (stock-holding) state", () => {
    expect(restoresStockOnTransition("RESERVED", "CANCELLED")).toBe(true);
    expect(restoresStockOnTransition("CONFIRMED", "CANCELLED")).toBe(true);
    expect(restoresStockOnTransition("CANCELLED", "CANCELLED")).toBe(false);
    expect(restoresStockOnTransition("RESERVED", "CONFIRMED")).toBe(false);
    expect(restoresStockOnTransition("CONFIRMED", "COMPLETED")).toBe(false);
  });
});

describe("Upload response parsing (no more Unexpected end of JSON input)", () => {
  it("parses a valid success envelope and preserves url/ok", () => {
    const parsed = parseUploadResponse(
      201,
      JSON.stringify({ ok: true, url: "https://x.public.blob.vercel-storage.com/a.png" }),
    );
    expect(parsed.ok).toBe(true);
    expect(parsed.url).toBe("https://x.public.blob.vercel-storage.com/a.png");
    expect(parsed.error).toBeUndefined();
  });

  it("requires HTTP success, explicit success and a nonempty URL", () => {
    expect(parseUploadResponse(201, '{"url":"/images/a.png"}').ok).toBe(false);
    expect(parseUploadResponse(201, '{"ok":true,"url":" "}').ok).toBe(false);
    expect(parseUploadResponse(500, '{"ok":true,"url":"/images/a.png"}').ok).toBe(false);
  });

  it("parses a JSON error envelope and preserves the server message", () => {
    const parsed = parseUploadResponse(503, JSON.stringify({ ok: false, error: "storage down" }));
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toBe("storage down");
  });

  it("returns a status-aware fallback for an empty body instead of throwing", () => {
    const parsed = parseUploadResponse(502, "");
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toContain("HTTP 502");
  });

  it("returns a status-aware fallback for HTML/plain-text platform error pages", () => {
    const parsed = parseUploadResponse(
      413,
      "<html><body>413 Request Entity Too Large</body></html>",
    );
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toContain("HTTP 413");
  });

  it("tolerates malformed JSON text without throwing", () => {
    const parsed = parseUploadResponse(500, "{ not json");
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toContain("HTTP 500");
  });
});

describe("Product image URL allowlist (upload persistence path)", () => {
  it("accepts local placeholders, local dev uploads, seeded unsplash, and Vercel Blob URLs", () => {
    expect(isAllowedProductImageUrl("/images/cat-books.svg")).toBe(true);
    expect(isAllowedProductImageUrl("/api/uploads/abc123.png")).toBe(true);
    expect(isAllowedProductImageUrl("https://images.unsplash.com/photo-1?w=640")).toBe(true);
    expect(
      isAllowedProductImageUrl("https://storeabc.public.blob.vercel-storage.com/img.png"),
    ).toBe(true);
  });

  it("rejects arbitrary hosts, plain HTTP, data URLs, and malformed input", () => {
    expect(isAllowedProductImageUrl("https://evil.example.com/x.png")).toBe(false);
    expect(isAllowedProductImageUrl("http://images.unsplash.com/x")).toBe(false);
    expect(isAllowedProductImageUrl("data:image/png;base64,AAAA")).toBe(false);
    expect(isAllowedProductImageUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedProductImageUrl("https://notblob.vercel-storage.com/x.png")).toBe(false);
    expect(isAllowedProductImageUrl("https://fakepublic.blob.vercel-storage.com.evil.com/x")).toBe(false);
  });
});

describe("API conflict mapping (409 semantics)", () => {
  it("maps Prisma unique constraint violations (duplicate review) to 409", () => {
    expect(statusForError({ code: "P2002", message: "Unique constraint failed" })).toBe(409);
  });

  it("maps sold-out reservation failures to 409", () => {
    expect(
      statusForError(
        new Error("Sorry, this item just sold out or does not have enough stock remaining."),
      ),
    ).toBe(409);
  });

  it("maps duplicate-review action failures to 409", () => {
    expect(statusForError(new Error("You have already reviewed this product."))).toBe(409);
  });

  it("maps invalid input messages to 400 and unknown failures to 500", () => {
    expect(statusForError(new Error("Invalid reservation input."))).toBe(400);
    expect(statusForError(new Error("Unexpected database hiccup"))).toBe(500);
    expect(statusForError(null)).toBe(500);
  });

  it("honours explicit conflict flags on structured action results", () => {
    expect(statusForActionResult({ ok: true })).toBe(200);
    expect(statusForActionResult({ ok: false, conflict: true, error: "sold out" })).toBe(409);
    expect(statusForActionResult({ ok: false, error: "Invalid reservation input." })).toBe(400);
    expect(statusForActionResult({ ok: false, error: "boom" })).toBe(500);
  });
});
