import { describe, expect, it } from "vitest";
import { escapeJsonLd } from "@/lib/format";
import {
  ORDER_STATUS_TRANSITIONS,
  isTransitionAllowed,
  restoresStockOnTransition,
} from "@/lib/order-transitions";
import { statusForActionResult, statusForError } from "@/lib/api-errors";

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
