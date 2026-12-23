import { beforeEach, expect, it, vi } from "vitest";
import { createProductAction } from "@/actions/vendor";
import { listingVisibility } from "@/lib/listing-visibility";

const m = vi.hoisted(() => ({
  user: vi.fn(), category: vi.fn(), create: vi.fn(), find: vi.fn(),
  cache: vi.fn(), error: vi.fn(), info: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getCurrentUser: m.user }));
vi.mock("@/lib/prisma", () => ({ prisma: {
  category: { findUnique: m.category },
  product: { create: m.create, findFirst: m.find },
} }));
vi.mock("next/cache", () => ({ revalidateTag: m.cache, revalidatePath: m.cache }));
vi.mock("@/lib/logger", () => ({ logger: { error: m.error, info: m.info } }));

const vendor = { id: "shop", slug: "books", status: "PENDING" };
const attempt = "12345678-1234-4000-8000-123456789abc";
function submit(overrides: Record<string, string> = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    attempt, title: "Book", description: "Book in great condition", price: "24.99",
    categoryId: "c", stock: "0", status: "PUBLISHED", vendorId: "forged", ...overrides,
  })) form.set(key, value);
  return createProductAction({}, form);
}
const redirect = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });

beforeEach(() => {
  vi.resetAllMocks();
  m.user.mockResolvedValue({ role: "VENDOR", vendor });
  m.category.mockResolvedValue({ id: "c", path: "books/textbooks" });
  m.find.mockResolvedValue(null);
});

it("uses authenticated ownership, saves zero stock and a placeholder, then redirects", async () => {
  await expect(submit()).rejects.toMatchObject(redirect("/vendor/products?created=1&listing="));
  expect(m.create.mock.calls[0][0].data).toMatchObject({
    vendorId: "shop", stock: 0, priceCents: 2499, status: "PUBLISHED",
    images: { create: [{ url: "/images/cat-books.svg", position: 0 }] },
  });
  expect(m.cache).toHaveBeenCalled();
});

it("saves drafts with five ordered images in one nested write", async () => {
  const images = Array.from({ length: 5 }, (_, i) => ({
    url: "https://store.public.blob.vercel-storage.com/" + i, position: i, alt: "Book",
  }));
  await expect(submit({ status: "DRAFT", imagesJson: JSON.stringify(images) }))
    .rejects.toMatchObject(redirect("created=1"));
  expect(m.create.mock.calls[0][0].data).toMatchObject({ status: "DRAFT", images: { create: images } });
});

it("keeps login and buyer redirects and rejects an unlinked storefront", async () => {
  m.user.mockResolvedValueOnce(null).mockResolvedValueOnce({ role: "BUYER" })
    .mockResolvedValueOnce({ role: "ADMIN" });
  await expect(submit()).rejects.toMatchObject(redirect("/login?next=/vendor/dashboard"));
  await expect(submit()).rejects.toMatchObject(redirect("/account"));
  expect((await submit()).error).toContain("No vendor storefront");
  expect(m.create).not.toHaveBeenCalled();
});

it("preserves every invalid field and rejects an invalid submission key", async () => {
  const result = await submit({ title: "", description: "", price: "-1", categoryId: "",
    stock: "", status: "REMOVED" });
  expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(
    ["categoryId", "description", "price", "status", "stock", "title"]);
  expect((await submit({ attempt: "invalid" })).ok).toBe(false);
  expect(m.create).not.toHaveBeenCalled();
});

it.each(["{", "null", "[null]", '[{"url":"https://example.com/a"}]', "[1,2,3,4,5,6]"])(
  "rejects invalid image input %s", async imagesJson => {
    expect((await submit({ imagesJson })).fieldErrors?.images).toBeTruthy();
    expect(m.create).not.toHaveBeenCalled();
  },
);

it("handles missing categories and lookup failures without leaking diagnostics", async () => {
  m.user.mockRejectedValueOnce(new Error("private"));
  expect((await submit()).ok).toBe(false);
  m.category.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("private"));
  expect((await submit()).fieldErrors?.categoryId).toBeTruthy();
  expect((await submit()).fieldErrors?.categoryId).toBeTruthy();
  expect(m.create).not.toHaveBeenCalled();
  expect(JSON.stringify(m.error.mock.calls)).not.toContain("private");
});

it("protects retries after a lost acknowledgement and failed confirmation", async () => {
  const rows = new Set<string>();
  m.create.mockImplementation(async ({ data }) => {
    if (rows.has(data.id)) throw { code: "P2002" };
    rows.add(data.id);
    throw new Error("private");
  });
  m.find.mockRejectedValueOnce(new Error("private")).mockImplementation(async ({ where }) =>
    where.vendorId === "shop" && rows.has(where.id) ? { id: where.id } : null);
  const result = await submit();
  expect(result.error).toContain("Check My Listings");
  expect(m.create).toHaveBeenCalledTimes(1);
  await expect(submit({ title: "Changed title" })).rejects.toMatchObject(redirect("recovered=1"));
  expect(rows.size).toBe(1);
  expect(JSON.stringify(m.error.mock.calls)).not.toContain("private");
});

it("scopes attempts to vendor and separates new submissions", async () => {
  m.user.mockResolvedValueOnce({ role: "ADMIN", vendor: { ...vendor, id: "another" } });
  for (const key of [attempt, attempt, attempt.replace("1234-", "4567-")]) {
    await expect(submit({ attempt: key })).rejects.toMatchObject(redirect("created=1"));
  }
  expect(new Set(m.create.mock.calls.map(([arg]) => arg.data.id)).size).toBe(3);
});

it("reports an insertion constraint failure and checks only the owner's row", async () => {
  m.create.mockRejectedValue({ code: "P2003", message: "private" });
  expect((await submit()).fieldErrors?.categoryId).toBeTruthy();
  expect(m.find.mock.calls[0][0].where).toEqual({ id: m.create.mock.calls[0][0].data.id, vendorId: "shop" });
  expect(m.cache).not.toHaveBeenCalled();
  expect(m.error).toHaveBeenCalledWith("vendor_product_failure", { stage: "insert", code: "P2003" });
});

it("redirects after a cache failure without repeating a successful write", async () => {
  m.cache.mockImplementationOnce(() => { throw new Error("private"); });
  await expect(submit()).rejects.toMatchObject(redirect("refresh=delayed"));
  expect(m.create).toHaveBeenCalledTimes(1);
  expect(m.find).not.toHaveBeenCalled();
});

it("explains approval, suspension, drafts and removal", () => {
  expect(listingVisibility("PENDING", "PUBLISHED")).toContain("once");
  expect(listingVisibility("SUSPENDED", "PUBLISHED")).toContain("cannot see");
  expect(listingVisibility("APPROVED", "PUBLISHED")).toContain("eligible");
  for (const status of ["PENDING", "SUSPENDED", "APPROVED"] as const) {
    expect(listingVisibility(status, "DRAFT")).toContain("hidden");
  }
  expect(listingVisibility("APPROVED", "REMOVED")).toContain("removed");
});
