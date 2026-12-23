import { afterEach, expect, it, vi } from "vitest";
import { uploadSelection } from "@/lib/product-upload";

function picker(...files: File[]) {
  return { files: files as unknown as FileList, value: "selected" };
}
const image = new File(["test"], "book.png");
const success = () => Response.json({ ok: true, url: "/api/uploads/book.png" }, { status: 201 });
afterEach(() => { vi.unstubAllGlobals(); });

it("clears rejected selections and allows retrying the same file", async () => {
  const fetch = vi.fn().mockResolvedValue(success());
  vi.stubGlobal("fetch", fetch);
  const input = picker(image);
  expect((await uploadSelection(input, 5)).error).toContain("5 images");
  expect(input.value).toBe("");
  const large = picker(new File([new Uint8Array(2097153)], "large.png"));
  expect((await uploadSelection(large, 0)).error).toContain("2 MB");
  expect(large.value).toBe("");
  expect(fetch).not.toHaveBeenCalled();
  expect((await uploadSelection(picker(image), 0)).error).toBeNull();
});

it("retains successes around a network failure and respects existing edit positions", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(success())
    .mockRejectedValueOnce(new Error("private-detail")).mockResolvedValueOnce(success()));
  const input = picker(image, image, image);
  const result = await uploadSelection(input, 2);
  expect(input.value).toBe("");
  expect(result.uploaded.map(i => i.position)).toEqual([2, 3]);
  expect(result.error).toContain("retry");
  expect(result.error).not.toContain("private-detail");
});

it("recovers from HTML, empty, disallowed URL and structured failures", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(new Response("<html>", { status: 413 }))
    .mockResolvedValueOnce(new Response("", { status: 502 }))
    .mockResolvedValueOnce(Response.json({ ok: true, url: "https://example.com/image" }))
    .mockResolvedValueOnce(Response.json({ ok: false, error: "Try later" }, { status: 503 })));
  const result = await uploadSelection(picker(image, image, image, image), 0);
  expect(result.uploaded).toEqual([]);
  expect(result.error).toMatch(/413.*502.*Invalid upload response.*Try later/);
});
