# CampusMart — Multi-Vendor Campus Marketplace

**CSC337 Advanced Web Technologies — Lab Terminal Project**

CampusMart is a full-stack multi-vendor university marketplace built with **Next.js 15.5 (App Router)**, **React 19**, **TypeScript (strict)**, **Tailwind CSS 4**, **PostgreSQL 16**, **Prisma ORM 6**, and **Zod**. Students, staff, societies, and small campus shops can discover listings, search and filter products, reserve stock atomically, track orders, leave verified reviews, manage vendor storefronts, and moderate platform activity.

The UI ships a token-driven design system with a full **light and dark theme** (Light / System / Dark selector in the shared header, persisted per visitor, resolved pre-paint to avoid theme flash).

---

## Key Features

- **Public Marketplace**: homepage with live DB stats, featured categories, featured & recently added listings, popular vendors, full catalogue search/filter/sort/pagination, deep hierarchical category browsing (`/categories/[...path]`), vendor directory and storefronts (`/vendors`, `/vendors/[slug]`, short URL `/s/[slug]`), statically generated Help Centre (`/help/[[...slug]]`), and a keyboard-accessible debounced header search with live suggestions from `GET /api/products?q=&limit=5`.
- **Buyer Area (`/account/*`)**: protected dashboard, order history, order status timeline with strict ownership checks (returns **404** for other users' orders), saved wishlist, and verified reviews (allowed only for buyers with a `COMPLETED` order).
- **Vendor Portal (`/vendor/*`)**: sales KPIs, storefront profile editor, full product CRUD, image uploads (up to 5 images per product, MIME + magic-byte validated, 2 MB each; **Vercel Blob** in production with a local-disk development fallback), explicit **Publish Now** on-demand revalidation, and incoming order status management against a strict transition map (cancelling restores stock exactly once).
- **Admin Console (`/admin/*`)**: platform overview, vendor approval/suspension, listing moderation, review deletion, and live aggregate PostgreSQL reports.
- **Concurrency-Safe Reservations**: an atomic conditional `UPDATE products SET stock = stock - $qty WHERE id = $id AND stock >= $qty AND status = 'PUBLISHED' AND vendor_id IN (SELECT id FROM vendors WHERE status = 'APPROVED')` inside a PostgreSQL transaction — two simultaneous buyers can never over-reserve the last unit, and suspended vendors cannot sell.
- **Security**: `bcryptjs` password hashing, HMAC-SHA256 signed `HttpOnly` `SameSite=Lax` cookies (`Secure` in production), two-level route protection (`src/middleware.ts` + DB-backed role/ownership checks in every protected Server Component, Server Action, and Route Handler), `next`-safe open-redirect sanitization, login rate limiting, Zod validation with a server-side product-image URL allowlist (local assets, seeded Unsplash imagery, and `*.public.blob.vercel-storage.com` only), XSS-escaped JSON-LD (`\u003c`), secret-protected cache invalidation, and `AUTH_SECRET` enforcement (≥ 32 chars in production, no fallback).
- **SEO & Performance**: `generateMetadata`, `sitemap.ts`, `robots.ts`, JSON-LD `Product` structured data, `next/font/google`, `next/image` with responsive `sizes` (priority reserved for the largest above-the-fold hero), composite database indexes, batched N+1-free rating queries, keyset `(created_at, id)`-style tuple pagination for deep cursor pages plus numbered pages, `unstable_cache` catalogue caching invalidated via `revalidateTag('products')`, streaming `<Suspense>` reviews, and CSR live stock polling.

---

## Technology Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js `15.5.31` (App Router, Turbopack dev) |
| UI | React `19.1`, Tailwind CSS `4`, Lucide React |
| Language | TypeScript `5.8` (strict mode) |
| Database | PostgreSQL `16` (Docker Compose; Neon in production) |
| ORM | Prisma `6.19.3` with versioned migrations |
| Validation | Zod `3.25` |
| Auth | `bcryptjs` + Web Crypto HMAC-SHA256 HTTP-only cookies |
| Object storage | `@vercel/blob` (production uploads) |
| Testing | Vitest `3` (unit), Playwright `1.52` (E2E) |
| Bundle Analysis | `@next/bundle-analyzer` |
| CI | GitHub Actions (typecheck, lint, unit tests, migrate + seed + build) |

---

## Local Setup

### 1. Prerequisites
- Node.js 20+ (tested on Node v24)
- Docker Desktop (for PostgreSQL 16)

### 2. Install dependencies
```bash
npm install
```
`postinstall` runs `prisma generate` automatically; the build script regenerates the client before `next build` so Vercel-style installs never ship a stale client.

### 3. Configure environment variables
Copy the placeholder template into both runtime locations:
```bash
cp .env.example .env.local   # Next.js runtime
cp .env.example .env         # Prisma CLI + tsx scripts
```
Then set local development values (see the table below). **Never commit `.env` or `.env.local`; only `.env.example` (placeholders) is tracked.**

### 4. Start PostgreSQL, migrate, and seed
```bash
npm run db:up          # postgres:16-alpine container on localhost:5433
npx prisma generate
npm run db:migrate      # prisma migrate deploy (uses DIRECT_URL)
npm run db:seed        # assignment-scale dataset
```
Seed creates **23 categories**, **50 vendors**, **2,000 products**, **2,000 images**, **500 users**, **5,000 orders**, and verified reviews. Scale is tunable via `SEED_VENDORS`, `SEED_PRODUCTS`, `SEED_USERS`, `SEED_ORDERS` (CI uses small values).

### 5. Run the app
```bash
npm run dev            # http://localhost:3000 (Turbopack)
```
Optionally verify the production build locally:
```bash
npm run build
npm run start
```

---

## Environment Variables

| Variable | Purpose | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Runtime Prisma connection | **Pooled** URL. Local: `postgresql://campusmart:campusmart_dev_password@localhost:5433/campusmart?schema=public&connection_limit=10`. Serverless production: pooled host with `?pgbouncer=true&connection_limit=1`. |
| `DIRECT_URL` | Migrations / CLI / seed | **Direct** (non-pooled) connection; Prisma's `directUrl`. DDL and bulk seed inserts must bypass PgBouncer transaction mode. |
| `AUTH_SECRET` | HMAC session signing | Generate with `openssl rand -base64 32`. **Production refuses to start with fewer than 32 characters**; development falls back to an explicit dev-only secret. |
| `REVALIDATE_SECRET` | On-demand cache invalidation | Sent as `x-revalidate-secret` on `POST /api/revalidate`. Generate separately from `AUTH_SECRET`. |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin | Drives metadata base, sitemap, robots, Open Graph. Set to the deployed URL after first Vercel deploy, then redeploy. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob access | Present in production/preview; when absent `/api/upload` uses the local `UPLOAD_DIR` fallback. Returned blob URLs pass product validation and `next/image` remote patterns. |
| `UPLOAD_DIR` | Development upload fallback | Defaults to `storage/uploads` (git-ignored except `.gitkeep`). |
| `SEED_VENDORS` / `SEED_PRODUCTS` / `SEED_USERS` / `SEED_ORDERS` | Seed scale | Assignment baseline: `50 / 2000 / 500 / 5000`. |

### Why pooled and direct connections both exist

Serverless platforms run each request in an isolated function instance. Without pooling, every instance opens its own PostgreSQL connection and a burst of traffic exhausts the database's `max_connections`, producing random `too many connections` failures. Neon's PgBouncer endpoint multiplexes many function instances onto few real connections; Prisma must therefore use the pooled URL with `pgbouncer=true&connection_limit=1` and prepared statements disabled for the pool. Migrations and the seeder are the exception: `CREATE TABLE`/`ALTER` and large multi-row inserts are unsafe behind transaction-mode pooling, so Prisma's `directUrl` (`DIRECT_URL`) points at the non-pooled host for `prisma migrate deploy`, `prisma studio`, and `db:seed`. Configure both once in the Vercel project's environment variables (Production + Preview) and never interchange them.

---

## Demo Accounts (Development Only)

All demo accounts share password **`Demo1234!`**

| Role | Email | Notes |
| --- | --- | --- |
| Admin | `admin@campusmart.edu` | `/admin`, `/admin/vendors`, `/admin/reports` |
| Vendor | `vendor@campusmart.edu` | Owns `cs-society-merch-desk` (`/s/cs-society-merch-desk`) |
| Buyer | `buyer@campusmart.edu` | Has a completed order (eligible to review) |
| Buyer 2 | `buyer2@campusmart.edu` | Private order for cross-buyer 404 testing |

---

## Commands Reference

```bash
npm run dev                # Next.js dev server (Turbopack)
npm run build              # prisma generate && next build
npm run start              # production server
npm run typecheck          # tsc --noEmit (strict)
npm run lint               # ESLint
npm test                   # Vitest unit suites
npm run test:e2e           # Playwright E2E (requires running server)
npm run test:concurrency   # real 5-way concurrent reservation test vs PostgreSQL
npm run analyze            # ANALYZE=true next build (bundle report)
npx tsx scripts/benchmark-queries.ts   # EXPLAIN ANALYZE / N+1 / keyset benchmarks
npm run db:up / db:down    # PostgreSQL container lifecycle
npm run db:migrate         # prisma migrate deploy (DIRECT_URL)
npm run db:migrate:dev     # prisma migrate dev
npm run db:seed            # tsx prisma/seed.ts
npm run db:studio          # Prisma Studio
```

---

## Testing

- **Unit (`npm test`)**: Vitest suites covering currency integer math, open-redirect sanitization, Zod schemas, HMAC session sign/verify and tamper rejection, the order-status transition map (including denied edges and single stock restoration), JSON-LD `\u003c` escaping with round-trip parsing, and HTTP conflict mapping (sold-out / duplicate-review → 409, invalid input → 400).
- **Concurrency (`npm run test:concurrency`)**: five simultaneous reservations for the final unit against real PostgreSQL — exactly one succeeds, stock never goes negative.
- **E2E (`npm run test:e2e`)**: Playwright covers homepage/stats, catalogue search, category navigation, auth redirects, redirect/rewrite rules (`/shop/:id` → `/products/:id`, `/old-help/*` → `/help/*`, `/s/:slug`), API status codes (health 200, unauthenticated revalidate/reserve/reviews 401), and the register-with-unique-email → browse → reserve → view order flow. **Run it locally against a seeded database and a running server**; it is not part of CI.

---

## API Routes

- `GET /api/products?q=&category=&cursor=&min=&max=&sort=&limit=` — cached, keyset-paginated JSON search (suggestion source for the header combobox; cursor requests with `sort=popular` are rejected with 400 because popularity ranking is not keyset-safe).
- `GET /api/products/[id]/stock` — uncached live stock (`Cache-Control: no-store`).
- `POST /api/orders/reserve` — JSON reservation endpoint delegating to the same atomic core as the Server Action (401 unauthenticated, 409 sold-out).
- `POST /api/reviews` — JSON verified-review endpoint (401 unauthenticated, 409 duplicate review).
- `POST /api/revalidate` — secret-protected on-demand cache invalidation.
- `POST /api/upload` — authenticated vendor image upload (JPEG/PNG/WebP, 1 byte–2 MB, magic-byte check; Vercel Blob in production, disk fallback in development).
- `GET /api/uploads/[filename]` — safe serving of development disk uploads.
- `GET /api/health` — application + PostgreSQL connectivity probe.

All Route Handlers return a consistent `{ ok, error | data }` JSON envelope and emit structured timing logs (`durationMs`, route, method).

---

## Rendering & Caching Strategy

| Route | Strategy | Revalidation |
| --- | --- | --- |
| `/help/[[...slug]]` | SSG | prebuilt via `generateStaticParams` |
| `/`, `/vendors`, `/vendors/[slug]`, `/categories/[...path]` | ISR | `revalidate = 60` + cache tags |
| `/products`, `/products/[id]` | ISR + on-demand | `revalidate = 60`; `unstable_cache` catalogue keyed by validated params with tag `products`; `revalidateTag`/`revalidatePath` on vendor mutations and via secret-protected API |
| `/account/*`, `/vendor/*`, `/admin/*` | SSR (dynamic) | per-user session cookies, never cached |
| Live stock badge | CSR | polls `/api/products/[id]/stock` (`no-store`) |
| Product reviews | streamed SSR | `<Suspense>` inside `/products/[id]`; personalized eligibility loads client-side to keep the page ISR-cacheable |

Cache tags (`src/lib/cache-tags.ts`): `products`, `product:<id>`, `reviews:<productId>`, `vendors`, `vendor:<slug>`, `categories`, `category:<path>`, `stats`.

---

## Continuous Integration

`.github/workflows/ci.yml` runs on every push to `main` and on all pull requests: dependency install (`npm ci`), `prisma generate`, strict typecheck, lint, Vitest unit tests, then — against an ephemeral `postgres:16` service with **placeholder-only env values** — `prisma migrate deploy`, a small seed, and the full production build (which prerenders ISR/SSG pages against real queries). No secrets are embedded in the workflow.

---

## Team Contribution Workflow

This project follows a **pull-request-based workflow**:

1. Every contributor commits from their own configured Git identity (`git config user.name` / `user.email`) — never share one identity across team members.
2. Create a feature branch from `main` (e.g. `final-fixes`) and push it.
3. Open a pull request into `main`; CI must pass before review/merge.
4. Never rewrite shared history (`git rebase`, `git commit --amend`) after pushing; add follow-up commits instead.

---

## Deployment (Vercel + Neon + Blob)

Production deploy target is Vercel with Neon PostgreSQL and a Vercel Blob store. The deployed URL is: **https://campusmart-csc337.vercel.app** *(placeholder — replace with the real deployment URL after first deploy)*.

Outline:
1. Provision a Neon project; copy the **pooled** connection string into `DATABASE_URL` (`pgbouncer=true&connection_limit=1`) and the **direct** string into `DIRECT_URL`.
2. From your machine, run `npx prisma migrate deploy` and `npm run db:seed` against the Neon URLs (verify seeded counts in Prisma Studio).
3. Import the GitHub repository into Vercel; create a Blob store and set `BLOB_READ_WRITE_TOKEN`; set `AUTH_SECRET` (`openssl rand -base64 32`), `REVALIDATE_SECRET`, and `NEXT_PUBLIC_SITE_URL`; deploy.
4. After the first deploy, update `NEXT_PUBLIC_SITE_URL` to the real deployment origin and redeploy so metadata/sitemap emit absolute URLs.
5. Post-deploy verification: `/api/health` 200; price edit + Publish Now reflected on `/products`; `/api/revalidate` returns 401 without the secret and 200 with it; another buyer's order URL returns 404; blob-backed image upload round-trips; concurrency and Lighthouse checks run against the production copy.

Docker deployments remain available via the included multi-stage `Dockerfile` and `docker-compose.yml`.

---

## Documentation & Evidence

- Technical report: [docs/REPORT.md](docs/REPORT.md)
- Screenshot & evidence checklist: [docs/EVIDENCE_CHECKLIST.md](docs/EVIDENCE_CHECKLIST.md)

---

## Known Limitations

- `sort=popular` uses numbered-page offsets (aggregate ranking is not keyset-safe).
- Development uploads use local disk; only production/preview write to Vercel Blob.
- In-memory login rate limiting is single-instance; multi-instance production should back it with Redis.
- E2E/Playwright, Lighthouse scores, and the deployed URL require local/browser/CI execution and are captured as evidence rather than asserted here.
