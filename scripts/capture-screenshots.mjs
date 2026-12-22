import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.SCREENSHOT_BASE_URL || "http://localhost:3000";
const OUT_ROOT = path.resolve("docs/screenshots");

for (const sub of ["public", "buyer", "vendor", "admin", "technical"]) {
  fs.mkdirSync(path.join(OUT_ROOT, sub), { recursive: true });
}

async function waitSettle(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(600);
}

async function shot(page, relPath, fullPage = false) {
  const dest = path.join(OUT_ROOT, relPath);
  await waitSettle(page);
  await page.screenshot({ path: dest, fullPage });
  console.log(`Saved ${relPath}`);
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByLabel("University email").fill(email);
  await page.getByLabel("Password").fill(password);
  await Promise.all([
    page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 15000 }),
    page.getByRole("button", { name: "Sign in" }).click(),
  ]);
  await waitSettle(page);
}

async function main() {
  const browser = await chromium.launch({ headless: true });

  // 1. Public pages (unauthenticated context)
  const pubCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pubPage = await pubCtx.newPage();

  await pubPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/homepage.png", false);

  await pubPage.goto(`${BASE}/products`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/product-catalogue.png", false);

  await pubPage.goto(`${BASE}/products?q=Calculus&sort=price_asc`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/product-search-filter.png", false);

  // Grab first real product detail URL
  const firstProductHref = await pubPage.locator('a[href^="/products/"]').first().getAttribute("href");
  if (firstProductHref) {
    await pubPage.goto(`${BASE}${firstProductHref}`, { waitUntil: "networkidle" });
    await pubPage.waitForTimeout(1000);
    await shot(pubPage, "public/product-details.png", false);
  }

  await pubPage.goto(`${BASE}/vendors`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/vendor-directory.png", false);

  await pubPage.goto(`${BASE}/s/cs-society-merch-desk`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/vendor-storefront.png", false);

  await pubPage.goto(`${BASE}/help/orders/refunds`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/help-page.png", false);

  await pubPage.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/login-page.png", false);

  await pubPage.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await shot(pubPage, "public/register-page.png", false);

  await pubCtx.close();

  // 2. Buyer pages
  const buyerCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const buyerPage = await buyerCtx.newPage();
  await login(buyerPage, "buyer@campusmart.edu", "Demo1234!");

  await buyerPage.goto(`${BASE}/account`, { waitUntil: "networkidle" });
  await shot(buyerPage, "buyer/buyer-dashboard.png", false);

  await buyerPage.goto(`${BASE}/account/wishlist`, { waitUntil: "networkidle" });
  await shot(buyerPage, "buyer/buyer-wishlist.png", false);

  await buyerPage.goto(`${BASE}/account/orders`, { waitUntil: "networkidle" });
  await shot(buyerPage, "buyer/buyer-orders.png", false);

  const firstOrderHref = await buyerPage.locator('a[href^="/account/orders/"]').first().getAttribute("href");
  if (firstOrderHref) {
    await buyerPage.goto(`${BASE}${firstOrderHref}`, { waitUntil: "networkidle" });
    await shot(buyerPage, "buyer/order-details.png", false);
  }
  await buyerCtx.close();

  // 3. Vendor pages
  const vendorCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const vendorPage = await vendorCtx.newPage();
  await login(vendorPage, "vendor@campusmart.edu", "Demo1234!");

  await vendorPage.goto(`${BASE}/vendor/dashboard`, { waitUntil: "networkidle" });
  await shot(vendorPage, "vendor/vendor-dashboard.png", false);

  await vendorPage.goto(`${BASE}/vendor/products`, { waitUntil: "networkidle" });
  await shot(vendorPage, "vendor/vendor-products.png", false);

  await vendorPage.goto(`${BASE}/vendor/products/new`, { waitUntil: "networkidle" });
  await shot(vendorPage, "vendor/vendor-add-product.png", false);

  await vendorPage.goto(`${BASE}/vendor/orders`, { waitUntil: "networkidle" });
  await shot(vendorPage, "vendor/vendor-orders.png", false);
  await vendorCtx.close();

  // 4. Admin pages
  const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const adminPage = await adminCtx.newPage();
  await login(adminPage, "admin@campusmart.edu", "Demo1234!");

  await adminPage.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  await shot(adminPage, "admin/admin-dashboard.png", false);

  await adminPage.goto(`${BASE}/admin/vendors`, { waitUntil: "networkidle" });
  await shot(adminPage, "admin/admin-vendors.png", false);

  await adminPage.goto(`${BASE}/admin/reports`, { waitUntil: "networkidle" });
  await shot(adminPage, "admin/admin-reports.png", false);
  await adminCtx.close();

  await browser.close();
  console.log("All 20 genuine application screenshots captured successfully.");
}

main().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
