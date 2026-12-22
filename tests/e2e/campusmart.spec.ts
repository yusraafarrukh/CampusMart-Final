import { expect, test } from "@playwright/test";

test.describe("CampusMart critical E2E flows", () => {
  test("homepage renders branding, stats, and featured listings", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/CampusMart/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/campus/i);
    await expect(page.getByText(/Featured listings/i)).toBeVisible();
  });

  test("catalogue search and category navigation work", async ({ page }) => {
    await page.goto("/products?q=Calculus");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Calculus/i);

    await page.goto("/categories/books/engineering/mechanics");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Mechanics/i);
  });

  test("unauthenticated users are redirected from protected routes with safe next param", async ({
    page,
  }) => {
    await page.goto("/account/orders");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Forders/);

    await page.goto("/vendor/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fvendor%2Fdashboard/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin/);
  });

  test("redirects and rewrites behave as configured", async ({ request, page }) => {
    const oldHelpRes = await request.get("/old-help/orders/refunds", { maxRedirects: 0 });
    expect([307, 308]).toContain(oldHelpRes.status());
    expect(oldHelpRes.headers().location).toContain("/help/orders/refunds");

    const shopRes = await request.get("/shop/test-id", { maxRedirects: 0 });
    expect(shopRes.status()).toBe(308);
    expect(shopRes.headers().location).toContain("/products/test-id");

    await page.goto("/s/cs-society-merch-desk");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/CS Society/i);
  });

  test("health and protected revalidate API endpoints respond with correct status codes", async ({
    request,
  }) => {
    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    const hJson = await health.json();
    expect(hJson.ok).toBe(true);
    expect(hJson.database.status).toBe("connected");

    const unauthReval = await request.post("/api/revalidate", {
      data: { tag: "products" },
    });
    expect(unauthReval.status()).toBe(401);

    const unauthReserve = await request.post("/api/orders/reserve", {
      data: { productId: "nonexistent", quantity: 1 },
    });
    expect(unauthReserve.status()).toBe(401);
    const reserveBody = await unauthReserve.json();
    expect(reserveBody.ok).toBe(false);

    const unauthReview = await request.post("/api/reviews", {
      data: { productId: "nonexistent", rating: 5, body: "unauthorized attempt" },
    });
    expect(unauthReview.status()).toBe(401);
    const reviewBody = await unauthReview.json();
    expect(reviewBody.ok).toBe(false);
  });

  test("register (unique email), browse, reserve, and view order flow", async ({ page }) => {
    const uniqueEmail = `e2e.buyer.${Date.now()}@campusmart.edu`;

    await page.goto("/register");
    await page.getByLabel("Full name").fill("E2E Flow Student");
    await page.getByLabel("Email address").fill(uniqueEmail);
    await page.getByLabel("Password").fill("E2eFlow123!");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/account/);

    await page.goto("/products?q=Wireless+Study+Headphones");
    await page.getByRole("link", { name: /Wireless Study Headphones/i }).first().click();
    await expect(page.getByText(/Live/i)).toBeVisible();

    const reserveButton = page.getByRole("button", { name: /Reserve now/i });
    await expect(reserveButton).toBeEnabled();
    await reserveButton.click();
    await expect(page.getByText(/Reservation confirmed/i)).toBeVisible();

    await page.getByRole("link", { name: /View order details/i }).click();
    await expect(page.getByText(/ORDER ID:/i)).toBeVisible();
  });
});
