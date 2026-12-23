import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { POST } from "@/app/api/upload/route";

const mock = vi.hoisted(() => ({
  put: vi.fn(), mkdir: vi.fn(), writeFile: vi.fn(), user: vi.fn(),
}));
vi.mock("@vercel/blob", () => ({ put: mock.put }));
vi.mock("fs/promises", () => ({ mkdir: mock.mkdir, writeFile: mock.writeFile }));
vi.mock("@/lib/auth", () => ({ getCurrentUser: mock.user }));

function upload() {
  const file = new File([new Uint8Array([137,80,78,71,0,0,0,0,0,0,0,0])], "a.png", { type: "image/png" });
  return POST({ formData: async () => ({ get: () => file }) } as unknown as NextRequest);
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
  vi.stubEnv("BLOB_STORE_ID", "");
  mock.user.mockResolvedValue({ id: "test", role: "VENDOR" });
  mock.put.mockResolvedValue({ url: "https://test.public.blob.vercel-storage.com/a.png" });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it.each([
  ["mock-token", "mock-store", { token: "mock-token" }],
  ["mock-token", "", { token: "mock-token" }],
  ["", "mock-store", { storeId: "mock-store" }],
] as const)("selects SDK credentials for %s / %s", async (token, store, options) => {
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", token);
  vi.stubEnv("BLOB_STORE_ID", store);
  expect((await upload()).status).toBe(201);
  expect(mock.put.mock.calls[0][2]).toEqual({
    ...options, access: "public", contentType: "image/png", addRandomSuffix: true, cacheControlMaxAge: 31536000,
  });
  expect(mock.mkdir).not.toHaveBeenCalled();
});

it.each([
  ["BLOB_STORE_ID", "missing runtime identity"],
  ["BLOB_STORE_ID", "identity rejected"],
  ["BLOB_READ_WRITE_TOKEN", "token rejected"],
])("fails closed for %s: %s", async (key, reason) => {
  vi.stubEnv(key, "configured");
  mock.put.mockRejectedValue(new Error(reason + " private-detail"));
  const response = await upload();
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain("private-detail");
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private-detail");
  expect(mock.mkdir).not.toHaveBeenCalled();
  expect(mock.writeFile).not.toHaveBeenCalled();
});

it("returns 503 without production configuration and never uses disk", async () => {
  vi.stubEnv("BLOB_STORE_ID", "  ");
  expect((await upload()).status).toBe(503);
  expect(mock.put).not.toHaveBeenCalled();
  expect(mock.mkdir).not.toHaveBeenCalled();
  expect(mock.writeFile).not.toHaveBeenCalled();
});

it("uses development disk storage and sanitizes write failures", async () => {
  vi.stubEnv("NODE_ENV", "development");
  expect((await (await upload()).json()).url).toMatch(/^\/api\/uploads\//);
  mock.writeFile.mockRejectedValue(new Error("private-detail"));
  expect((await upload()).status).toBe(500);
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private-detail");
  expect(mock.put).not.toHaveBeenCalled();
});

it("keeps authorization checks and catches unexpected lookup errors", async () => {
  mock.user.mockResolvedValueOnce(null).mockResolvedValueOnce({ role: "BUYER" })
    .mockRejectedValueOnce(new Error("private-detail"));
  expect((await upload()).status).toBe(401);
  expect((await upload()).status).toBe(403);
  const response = await upload();
  expect(response.status).toBe(500);
  expect((await response.json()).ok).toBe(false);
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private-detail");
  expect(mock.put).not.toHaveBeenCalled();
});

it("uses the installed SDK to attach runtime OIDC identity and store ID separately", async () => {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url");
  const identity = "test." + payload + ".test";
  vi.stubEnv("VERCEL_OIDC_TOKEN_FILE", "");
  vi.stubEnv("VERCEL_OIDC_TOKEN", identity);
  vi.stubEnv("BLOB_STORE_ID", "store_example");
  const url = "https://example.public.blob.vercel-storage.com/test.png";
  const transport = vi.fn(async (_input: unknown, init: RequestInit) => {
    const headers = new Headers(init.headers);
    expect(headers.get("authorization") === "Bearer " + identity).toBe(true);
    expect(headers.get("x-vercel-blob-store-id")).toBeTruthy();
    return Response.json({ url, pathname: "test.png", contentType: "image/png" });
  });
  vi.stubGlobal("fetch", transport);
  const sdk = await vi.importActual<typeof import("@vercel/blob")>("@vercel/blob");
  mock.put.mockImplementation(sdk.put);
  expect((await upload()).status).toBe(201);
  expect(transport).toHaveBeenCalledTimes(1);
});
