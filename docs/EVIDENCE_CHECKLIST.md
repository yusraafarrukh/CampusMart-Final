# Submission Evidence Checklist — CampusMart

Use this checklist to capture final manual artifacts required for the CSC337 PDF report and demo video.

## Screenshots to Capture (`docs/evidence/`)

- [ ] `01-home-desktop.png` — Homepage hero, stats strip, categories, featured listings (1440×900)
- [ ] `02-home-mobile.png` — Homepage responsive mobile layout (390×844)
- [ ] `03-catalogue-search.png` — `/products?q=Calculus` showing filters & pagination
- [ ] `04-category-deep.png` — `/categories/books/engineering/mechanics` breadcrumbs & listings
- [ ] `05-product-detail.png` — `/products/[id]` showing live stock badge, reserve panel, streamed reviews
- [ ] `06-vendor-storefront.png` — `/s/cs-society-merch-desk` rewritten short storefront URL
- [ ] `07-help-ssg.png` — `/help/orders/refunds` Help Centre article
- [ ] `08-account-orders.png` — `/account/orders` private buyer history
- [ ] `09-order-404.png` — Buyer attempting another buyer's order URL returning 404
- [ ] `10-vendor-dashboard.png` — `/vendor/dashboard` KPIs and storefront profile form
- [ ] `11-vendor-products.png` — `/vendor/products` with Edit / Publish Now / Remove buttons
- [ ] `12-admin-dashboard.png` — `/admin` moderation overview & `/admin/reports`
- [ ] `13-next-build-output.png` — Terminal screenshot of `npm run build` showing SSG/ISR/Dynamic routes
- [ ] `14-concurrency-test.png` — Terminal screenshot of `npm run test:concurrency` passing (1/5 succeeded)
- [ ] `15-explain-analyze.png` — Terminal screenshot of `npx tsx scripts/benchmark-queries.ts`
- [ ] `16-lighthouse-home.png` — Chrome DevTools Lighthouse mobile report for `/`
- [ ] `17-lighthouse-product.png` — Chrome DevTools Lighthouse mobile report for `/products/[id]`
- [ ] `18-lighthouse-catalogue.png` — Chrome DevTools Lighthouse mobile report for `/products`

## Demo Video Scenarios (5–8 minutes)

1. **Visitor search & login return flow**: Search "Calculus", filter by category/price, open product, click "Sign in to reserve", log in as `buyer@campusmart.edu`, confirm redirect returns directly to the product page.
2. **Cache invalidation / Publish Now**: Log in as `vendor@campusmart.edu`, edit a product price on `/vendor/products/[id]/edit`, click Save & revalidate now (or Publish Now), verify public catalogue reflects the new price immediately.
3. **Concurrent reservation test**: Show `npm run test:concurrency` running 5 simultaneous reservations on stock = 1 → exactly 1 succeeds, 4 fail, stock = 0.
4. **Cross-buyer authorization**: Open `buyer2`'s order ID while logged in as `buyer@campusmart.edu` → confirm **404 Not Found**.
5. **Redirects & rewrites**: Show `/shop/test` → `/products/test`, `/old-help/orders/refunds` → `/help/orders/refunds`, and `/s/cs-society-merch-desk` rewrite.
6. **Live stock polling**: Open `/products/[id]` and update stock in Vendor Portal; confirm stock badge updates without page reload.
7. **Admin moderation**: Log in as `admin@campusmart.edu`, approve/suspend a vendor and show `/admin/reports`.
