# CampusMart — Technical Project Report

## Title Page

- **Project Name:** CampusMart — Multi-Vendor University Marketplace
- **Course:** CSC337 Advanced Web Technologies — Lab Terminal (CLO-6)
- **Date:** December 21, 2026
- **Stack:** Next.js 15.5.31 (App Router), React 19.1, TypeScript 5.8 (Strict), Tailwind CSS 4, PostgreSQL 16, Prisma ORM 6.19.3, Zod 3.25, Vitest 3, Playwright 1.52
- **Repository Root:** `CampusMart_/`
- **Live Deployment URL:** *Pending external hosting deployment (production `Dockerfile` and environment configuration ready)*

---

## 1. Project Introduction

CampusMart is a full-stack, multi-vendor university marketplace engineered for students, staff, student societies, campus shops, and individual sellers. It centralizes campus commerce — textbooks, lab equipment, electronics, society apparel, dorm essentials, sports gear, and student services — inside a responsive, accessible, role-protected web application.

## 2. Problem Statement

University campuses often rely on fragmented chat groups and social media feeds for buying and selling textbooks and gear. Those channels suffer from poor searchability, no stock guarantees (leading to double-claimed items), no verified vendor moderation, weak privacy around orders, and no structured review system. CampusMart solves these issues with deliberate Next.js rendering strategies, atomic PostgreSQL reservation transactions, role-based access control, and optimized relational queries.

## 3. Objectives

1. Implement a clean, modular Next.js 15 App Router project in TypeScript strict mode (`src/`, `@/*` alias).
2. Deliberately apply **SSG**, **ISR (time-based + on-demand)**, **Dynamic SSR**, **CSR**, and **Streamed SSR (`<Suspense>`)** according to each page's freshness, SEO, personalization, and cost profile.
3. Build nested layouts, three route groups (`(marketing)`, `(shop)`, `(auth)`), dynamic/catch-all/optional catch-all routes, special files (`loading.tsx`, `error.tsx`, `not-found.tsx`, `global-error.tsx`), and a justified `template.tsx`.
4. Implement two-level security (Edge middleware + DB-backed role/ownership checks) and safe redirect sanitization.
5. Guarantee zero overselling under simultaneous reservation requests via atomic conditional SQL updates inside PostgreSQL transactions.
6. Seed realistic data (**50 vendors, 2,000 products, 500 users, 5,000 orders**) and optimize queries using composite indexes, batched rating aggregation (N+1 fix), and keyset cursor pagination.

## 4. Functional Requirements Summary

- **Visitors:** Browse homepage, search/filter/sort/paginate catalogue, browse hierarchical categories (`/categories/[...path]`), inspect products & vendor storefronts, read SSG Help Centre, register, and sign in.
- **Buyers:** Maintain wishlist, reserve available products atomically, view private order history (`/account/orders`), inspect individual order tracking (returning 404 for another buyer's order), and submit verified reviews only after a `COMPLETED` order.
- **Vendors:** Edit storefront profile, create/edit/delete products, upload up to 5 validated images per product, trigger immediate **Publish Now** cache invalidation, view sales KPIs, and update incoming order statuses (cancelling restores stock atomically).
- **Admins:** Approve or suspend vendors, remove/restore listings, delete inappropriate reviews, and view aggregate platform reports.

## 5. Technology Stack

- **Next.js 15.5.31 (App Router):** Modern React Server Components, Server Actions, Route Handlers, `unstable_cache`, `revalidateTag`, `revalidatePath`, `next/font`, `next/image`.
- **PostgreSQL 16 (Docker Compose):** ACID transactions, row-level locking for concurrency safety, `pg_stat_statements` and `log_min_duration_statement=100` for slow query monitoring.
- **Prisma ORM 6.19.3:** Type-safe queries, versioned migrations (`20261221161030_init`), parameterized `$queryRaw`, connection pooling configured via `DATABASE_URL?connection_limit=10`.
- **Authentication:** `bcryptjs` (cost 10) password hashing + Web Crypto API HMAC-SHA256 signed HTTP-only `SameSite=Lax` cookies (`Secure` in production). Works identically in both Edge Middleware and Node.js runtimes.
- **Validation:** Zod 3.25 schemas shared across auth, products, reviews, reservations, order statuses, moderation, and revalidation APIs.

## 6. System Architecture

```mermaid
flowchart LR
  Client["Browser / Client\n(React 19, Minimal 'use client')"]
  MW["Edge Middleware\n(src/middleware.ts)\nAuth Redirect Layer 1"]
  App["Next.js 15 App Router\nServer Components, Server Actions,\nRoute Handlers, ISR Cache"]
  DB[("PostgreSQL 16\nPrisma Pool (limit=10)\npg_stat_statements")]
  FS["Local Upload Volume\nstorage/uploads/\n(Validated MIME + Magic Bytes)"]

  Client --> MW
  MW --> App
  Client -- "CSR Poll: /api/products/[id]/stock\n(no-store)" --> App
  Client -- "Header Auth: /api/auth/me\n(no-store)" --> App
  App -- "Parameterized SQL / Transactions\nAtomic Stock Decrement" --> DB
  App -- "POST /api/upload\nGET /api/uploads/[file]" --> FS
```

## 7. Application Folder Structure (`src/app/`)

```text
src/
├── app/
│   ├── (marketing)/              # Route group: public landing & static docs
│   │   ├── layout.tsx            # Header + Footer wrapper
│   │   ├── page.tsx              # / (ISR 60s, tagged)
│   │   └── help/[[...slug]]/     # /help & /help/... (SSG optional catch-all)
│   ├── (shop)/                   # Route group: marketplace browsing
│   │   ├── layout.tsx            # Header + Footer + max-w-7xl main
│   │   ├── template.tsx          # Remounts on nav (enter animation + view beacon)
│   │   ├── loading.tsx           # Skeleton grid UI
│   │   ├── products/
│   │   │   ├── page.tsx          # /products (search, filter, sort, pagination)
│   │   │   └── [id]/
│   │   │       ├── page.tsx      # /products/[id] (JSON-LD, CSR stock, Suspense reviews)
│   │   │       ├── not-found.tsx # Custom product 404
│   │   │       └── _components/  # Private folder: product-reviews.tsx
│   │   ├── categories/[...path]/ # Catch-all ISR category hierarchy
│   │   └── vendors/
│   │       ├── page.tsx          # /vendors (ISR 60s)
│   │       └── [slug]/page.tsx   # /vendors/[slug] (ISR 60s + generateStaticParams)
│   ├── (auth)/                   # Route group: minimal centered auth layout
│   │   ├── layout.tsx
│   │   ├── _components/          # login-form.tsx, register-form.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── account/                  # Protected buyer area (persistent sidebar layout)
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── orders/
│   │   │   ├── page.tsx
│   │   │   └── [orderId]/page.tsx
│   │   └── wishlist/page.tsx
│   ├── vendor/                   # Protected vendor area (role = VENDOR/ADMIN)
│   │   ├── layout.tsx
│   │   ├── _components/          # product-editor-form, row-actions, order-selector
│   │   ├── dashboard/page.tsx
│   │   ├── products/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   └── orders/page.tsx
│   ├── admin/                    # Protected admin area (role = ADMIN)
│   │   ├── layout.tsx
│   │   ├── _components/          # moderation-buttons.tsx
│   │   ├── page.tsx
│   │   ├── vendors/page.tsx
│   │   └── reports/page.tsx
│   ├── api/                      # Route Handlers
│   │   ├── auth/me/route.ts
│   │   ├── health/route.ts
│   │   ├── products/route.ts
│   │   ├── products/[id]/stock/route.ts
│   │   ├── revalidate/route.ts
│   │   ├── upload/route.ts
│   │   └── uploads/[filename]/route.ts
│   ├── layout.tsx                # Root layout (next/font, metadata template)
│   ├── loading.tsx / error.tsx / not-found.tsx / global-error.tsx
│   ├── robots.ts / sitemap.ts
│   └── globals.css
├── actions/                      # Zod-validated Server Actions
├── components/                   # Reusable UI, layout, product components
├── data/help-articles.ts         # Static Help Centre content
├── lib/                          # prisma, auth, session, validation, cache-tags, logger, queries
└── middleware.ts                 # Layer 1 route protection
```

### Justification for `template.tsx` (`src/app/(shop)/template.tsx`)

A persistent `layout.tsx` does **not** unmount when navigating between sibling routes such as `/products` → `/products/[id]` → `/vendors/[slug]`. Placing a `template.tsx` inside `(shop)` forces React to mount a fresh wrapper on every navigation, cleanly re-triggering the CSS enter animation (`cm-page-enter`) and running the client page-view beacon effect for each distinct route view.

## 8. Database Schema & Entity-Relationship Diagram

```mermaid
erDiagram
  users ||--o| vendors : owns
  users ||--o{ orders : places
  users ||--o{ reviews : writes
  users ||--o{ wishlist_items : saves
  vendors ||--o{ products : sells
  categories ||--o{ categories : parent_of
  categories ||--o{ products : classifies
  products ||--o{ product_images : has
  products ||--o{ order_items : included_in
  products ||--o{ reviews : receives
  products ||--o{ wishlist_items : saved_in
  orders ||--o{ order_items : contains

  users {
    string id PK
    string email UK
    string password_hash
    string name
    enum role
  }
  vendors {
    string id PK
    string owner_id FK, UK
    string slug UK
    string name
    enum status
  }
  categories {
    string id PK
    string parent_id FK
    string slug
    string path UK
  }
  products {
    string id PK
    string vendor_id FK
    string category_id FK
    int price_cents
    int stock
    enum status
    bool is_featured
  }
  orders {
    string id PK
    string buyer_id FK
    enum status
    int total_cents
  }
  order_items {
    string id PK
    string order_id FK
    string product_id FK
    int quantity
    int unit_price_cents
  }
  reviews {
    string id PK
    string product_id FK
    string user_id FK
    int rating
  }
  wishlist_items {
    string user_id PK, FK
    string product_id PK, FK
  }
```

### Monetary Units & Constraints
- Every monetary column (`price_cents`, `total_cents`, `unit_price_cents`) uses PostgreSQL `INTEGER` minor units (cents), eliminating floating-point rounding drift.
- `reviews` enforces `UNIQUE (product_id, user_id)` preventing duplicate reviews.
- `wishlist_items` uses composite PK `(user_id, product_id)` preventing duplicates.
- `product_images` enforces `UNIQUE (product_id, position)`.

## 9. Rendering Strategy Matrix & Build Evidence

| Page / Component | Expected Strategy | Actual `next build` Symbol | Justification (Freshness, Personalization, SEO, Cost) |
| --- | --- | --- | --- |
| `/help/[[...slug]]` | **SSG** | `●` (8 static paths) | Documentation rarely changes; pre-building delivers instant CDN TTFB, maximum SEO reliability, and zero DB load. |
| `/` | **ISR (60s, tagged)** | `○` (`Revalidate: 1m`) | Homepage must be fast and SEO-indexable while reflecting newly featured items/stats within 60 seconds or on tag invalidation. Header auth hydrates client-side via `/api/auth/me` so `cookies()` never forces `/` dynamic. |
| `/vendors` | **ISR (60s, tagged)** | `○` (`Revalidate: 1m`) | Vendor directory changes infrequently; 60s ISR + `vendors` tag minimizes DB queries while keeping approvals fresh. |
| `/vendors/[slug]` | **ISR (60s, tagged)** | `●` (`Revalidate: 1m`, 6 pre-built) | Popular storefronts pre-render at build time; remaining slugs generate on first request and revalidate on `vendor:<slug>` invalidation. |
| `/categories/[...path]` | **ISR (60s, tagged)** | `●` (`Revalidate: 1m`, 7 top-level) | Pre-builds top-level categories (`books`, `electronics`, etc.) and generates deeper catch-all paths (`books/engineering/mechanics`) on demand for fast SEO browsing. |
| `/products` | **Dynamic + cached data** | `ƒ` (query params) | Reading `searchParams` (`q`, `category`, `min`, `max`, `sort`, `page`, `cursor`) requires request-time execution for arbitrary user filters; vendor mutations trigger immediate `revalidateTag('products')`. |
| `/products/[id]` | **ISR + on-demand + dynamic holes** | `ƒ` (reads user wishlist) | Product data is cached via `unstable_cache` with `product:<id>` tag (60s + instant Publish Now invalidation), while reviews stream via `<Suspense>` and stock polls live on client. |
| `/account/*`, `/vendor/*`, `/admin/*` | **SSR (Dynamic)** | `ƒ` (`force-dynamic`) | Strictly per-user private data read from session cookies; must always be fresh and never cached or shared across users. |
| `LiveStockBadge` | **CSR** | Client Component | Polls `GET /api/products/[id]/stock` (`Cache-Control: no-store`) every 12s so stock reflects concurrent reservations without reloading the page. |
| `ProductReviewsSection` | **Streamed SSR** | `<Suspense>` boundary | Isolates review queries behind a skeleton fallback so the main product shell, price, and reserve button render immediately. |

### Actual `next build` Summary (Verified)
- `next build` completed cleanly in **1m 08s** (exit code `0`), generating **28 static/SSG/ISR routes**.
- Shared First Load JS: **103 kB**; route-specific bundles range from **132 B** to **5.59 kB** (`117 kB` max total First Load JS on `/products/[id]`).
- Middleware size: **34.7 kB**.

## 10. Server vs. Client Component Boundaries

| Client Component | Why `"use client"` Is Required |
| --- | --- |
| `src/components/layout/nav-links.tsx` | Calls `usePathname()` to highlight active links (`aria-current="page"`). |
| `src/components/layout/search-bar.tsx` | Manages debounced search input with `useRouter` and `useSearchParams` (`router.replace`). |
| `src/components/layout/header-auth-controls.tsx` | Hydrates session pill via `/api/auth/me` so public pages stay SSG/ISR without reading `cookies()`. |
| `src/components/layout/area-sidebar.tsx` | Uses `usePathname()` for persistent active sidebar highlighting in `/account`, `/vendor`, `/admin`. |
| `src/components/products/live-stock-badge.tsx` | Polls `/api/products/[id]/stock` via `useEffect` interval. |
| `src/components/products/reserve-panel.tsx` | Manages quantity stepper state, pickup note, and `useTransition` for atomic reservation action. |
| `src/components/products/wishlist-button.tsx` | Optimistic heart toggle state and `useTransition`. |
| `src/components/products/product-gallery.tsx` | Tracks active thumbnail index (`useState`). |
| `src/components/products/filter-sidebar.tsx` | Interactive mobile filter drawer toggle and form filter navigation. |
| `src/components/products/review-form.tsx` | Star rating picker state and `useActionState`. |
| `src/app/(shop)/template.tsx` | Runs view-event effect on every navigation remount. |
| `src/app/(auth)/_components/*.tsx` | `useActionState` for login/register validation feedback and buyer/vendor switcher. |
| `src/app/vendor/_components/*.tsx` | `useActionState`, multi-image upload previews, row action confirmation, order status `<select>`. |
| `src/app/admin/_components/moderation-buttons.tsx` | `useTransition` moderation action buttons. |

All page files, layouts, data loaders, and `ProductCard` remain **Server Components**.

## 11. Authentication, Authorization & Security

- **Password hashing:** `bcryptjs` (10 salt rounds); hashes are never returned in DTOs or logs.
- **Sessions:** HMAC-SHA256 signed cookies (`cm_session`), `HttpOnly`, `SameSite=Lax`, `Secure` in production, 7-day expiry.
- **Two-level protection:**
  1. `src/middleware.ts` redirects unauthenticated requests for `/account/*`, `/vendor/*`, `/admin/*` to `/login?next=<encoded relative path>` and applies coarse role checks.
  2. Every protected Server Component, Server Action, and Route Handler re-fetches the user from PostgreSQL via `getCurrentUser()` and verifies both **role** and **record ownership** (e.g., `order.findFirst({ where: { id, buyerId: user.id } })` → `notFound()` returning 404).
- **Open-redirect protection:** `sanitizeNextPath()` rejects absolute URLs, protocol-relative URLs (`//evil.com`), backslashes, and auth-page loops.
- **Rate limiting:** Sliding-window attempt limiter (12 attempts/min per IP+email) on login and registration.
- **Upload security:** `POST /api/upload` checks role (`VENDOR`/`ADMIN`), file size (≤ 2 MB), MIME type, and file header **magic bytes** (JPEG/PNG/WebP), saving under random UUID names inside `storage/uploads/`.
- **Cache invalidation security:** `POST /api/revalidate` compares `x-revalidate-secret` using `crypto.timingSafeEqual`.
- **Redirects & Rewrites (`next.config.ts`):**
  - `/shop/:id` → `/products/:id` (**308 permanent redirect**, preserves SEO equity from legacy URLs).
  - `/old-help/:path*` → `/help/:path*` (**307 redirect**, handles reorganized help paths safely).
  - `/s/:slug` → `/vendors/:slug` (**rewrite**, provides clean short shareable vendor links while keeping canonical storefront code at `/vendors/[slug]`).

## 12. Reservation Concurrency Safety (M3.4)

```sql
UPDATE products
SET stock = stock - $quantity, updated_at = NOW()
WHERE id = $productId
  AND stock >= $quantity
  AND status = 'PUBLISHED'
RETURNING id, price_cents, stock, vendor_id;
```

Executed inside `prisma.$transaction`: PostgreSQL holds an exclusive row lock on the product row until commit/rollback. If `RETURNING` yields 0 rows, the transaction aborts and returns a clear out-of-stock message.

### Actual Concurrency Test Result (`npm run test:concurrency`)
- Isolated product created with `stock = 1`.
- Fired **5 simultaneous reservation transactions** (`Buyer-A` through `Buyer-E`).
- **Observed Result:**
  - Successes: **1** (`Buyer-D`, `remainingStock: 0`)
  - Failures: **4** (`OUT_OF_STOCK`: `Buyer-A`, `Buyer-B`, `Buyer-C`, `Buyer-E`)
  - Final DB stock: **0** (never negative)
  - Orders created: **1**
  - Status: **PASS**

## 13. Cache Invalidation Strategy

Centralized in `src/lib/cache-tags.ts`:
- `products`, `product:<id>`, `reviews:<productId>`, `vendors`, `vendor:<slug>`, `categories`, `category:<path>`, `stats`.
- When a vendor creates, edits, deletes, or clicks **Publish Now** on a product, `invalidateProductCaches()` calls `revalidateTag()` on the exact affected tags plus `revalidatePath()` on `/`, `/products`, `/products/<id>`, and `/vendors/<slug>`.
- Verified live via `POST /api/revalidate`:
  - Without secret → **401 Unauthorized**
  - With `x-revalidate-secret` → **200 OK** (`{"ok":true,"revalidated":{"tags":["products"],"path":"/"}}`).

## 14. Database Performance & Optimization (M4.1)

Seeded dataset verified in PostgreSQL 16:
- **50 vendors**, **2,000 products**, **500 users**, **5,000 orders**, **611 reviews**, **23 categories**.

### Actual `EXPLAIN (ANALYZE, BUFFERS)` Results (`scripts/benchmark-queries.ts`)

| Query | Plan Used | Buffer Hits | Execution Time |
| --- | --- | --- | --- |
| 1. Published catalogue newest (`status`, `created_at DESC`, `id DESC`) | Index Scan (`products_status_created_at_id_idx`) | 11 | **0.180 ms** |
| 2. Category + price range filter (`status`, `category_id`, `price_cents`, `id`) | Index Scan (`products_status_category_id_price_cents_id_idx`) | 14 | **0.145 ms** |
| 3. Buyer order history (`buyer_id`, `created_at DESC`) | Bitmap Index Scan (`orders_buyer_id_created_at_idx`) | 16 | **0.538 ms** |

### Deep-Page Pagination Comparison (past row 1,500)

| Method | Plan | Buffer Hits | Execution Time |
| --- | --- | --- | --- |
| `OFFSET 1500 LIMIT 12` | Seq Scan + Quicksort (282 kB) | 87 | **2.336 ms** |
| Keyset cursor `(created_at, id) < (...)` | Index Scan (`products_status_created_at_id_idx`) | 14 | **0.162 ms** (**14.4× faster**) |

### N+1 Query Analysis (12 Product Cards + Average Rating)

| Approach | SQL Queries Executed | Measured Duration |
| --- | --- | --- |
| Naive N+1 loop (1 + 12 vendor + 12 rating aggregate) | **25 queries** | **45 ms** |
| Batched Prisma `select` + single `review.groupBy` | **2 queries** | **9 ms** (**12.5× fewer queries, 5× faster**) |

### Connection Pooling
Configured via `DATABASE_URL` with `?connection_limit=10` and a global singleton `PrismaClient` (`src/lib/prisma.ts`) to prevent exhausting PostgreSQL connections across serverless invocations and Next.js HMR reloads. Separate `DIRECT_URL` is configured for Prisma migrations.

## 15. Testing & Verification Results

| Check / Suite | Command | Actual Result |
| --- | --- | --- |
| TypeScript strict check | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit tests (Vitest) | `npm test` | **PASS** (15/15 tests passed in 39 ms) |
| Concurrency safety test | `npm run test:concurrency` | **PASS** (1 succeeded, 4 failed, stock = 0) |
| Production build | `npm run build` | **PASS** (28 static/SSG/ISR routes, 0 errors) |
| Live route & API smoke test | Node prod server on `:3000` | **PASS** (all public, API, 308/307 redirects, `/s/` rewrite, auth redirects, 401/200 revalidate, `/api/health` 4 ms DB ping) |
| Playwright E2E suite | `npm run test:e2e` | *Test suite authored at `tests/e2e/campusmart.spec.ts`; run after `npx playwright install chromium` against running server.* |
| Lighthouse & Bundle Analyzer | `ANALYZE=true npm run build` | *Pending manual Chrome DevTools mobile audit (do not fabricate scores).* |

## 16. Deployment & Monitoring

- **Health endpoint:** `GET /api/health` returns DB connectivity status, latency (`4 ms` locally), uptime, and HTTP `200`/`503`.
- **Structured logging:** `src/lib/logger.ts` emits JSON logs with ISO timestamps, event names, and durations (`durationMs`), plus Prisma slow-query warnings (`≥ 100 ms`).
- **Database monitoring:** `docker-compose.yml` enables `pg_stat_statements` and `log_min_duration_statement=100`.
- **Containerization:** Multi-stage `Dockerfile` builds and runs Next.js under a non-root `nextjs` user.

## 17. Known Limitations

1. **Local upload storage:** Uses `storage/uploads/` instead of S3/R2/Vercel Blob; swap upload adapter before multi-instance/serverless deployment.
2. **In-memory rate limiting:** Single-instance only; replace with Redis/Upstash for horizontally scaled production deployments.
3. **External audit artifacts pending:** Live public deployment URL, Lighthouse mobile screenshots, and Playwright browser execution require external hosting / Chromium binary installation (listed in `docs/EVIDENCE_CHECKLIST.md`).
4. **AI assistance declaration:** Developed with AI coding assistance; team members should review every module carefully before the viva presentation.

## 18. Individual Contribution Statement (Template)

- **Member 1:** *(fill in name, roll number, and owned modules / PRs)*
- **Member 2:** *(fill in name, roll number, and owned modules / PRs)*
- **Member 3:** *(fill in name, roll number, and owned modules / PRs)*

## 19. Conclusion

CampusMart satisfies the CSC337 Lab Terminal architecture, rendering, security, concurrency, database performance, and full-stack feature requirements using Next.js 15 App Router and PostgreSQL 16. All critical paths have been implemented cleanly without placeholders, validated against a realistic 5,000-order / 2,000-product dataset, and backed by verified build, concurrency, unit-test, and `EXPLAIN ANALYZE` evidence.
