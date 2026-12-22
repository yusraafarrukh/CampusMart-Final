# CampusMart — Multi-Vendor Campus Marketplace

**CSC337 Advanced Web Technologies — Lab Terminal Project**

CampusMart is a full-stack multi-vendor university marketplace built with **Next.js 15 (App Router)**, **React 19**, **TypeScript (strict)**, **Tailwind CSS v4**, **PostgreSQL 16**, and **Prisma ORM**. Students, staff, societies, and small campus shops can discover listings, search and filter products, reserve stock atomically, track orders, leave verified reviews, manage vendor storefronts, and moderate platform activity.

---

## Key Features

- **Public Marketplace**: Homepage with live DB stats, featured categories, featured & recently added listings, popular vendors, full catalogue search/filter/sort/pagination, deep hierarchical category browsing (`/categories/[...path]`), vendor directory and storefronts (`/vendors`, `/vendors/[slug]`, short URL `/s/[slug]`), and statically generated Help Centre (`/help/[[...slug]]`).
- **Buyer Area (`/account/*`)**: Protected dynamic dashboard, order history, order status tracking with strict ownership checks (returns **404** for other users' orders), saved wishlist, and verified reviews (allowed only for buyers with a `COMPLETED` order).
- **Vendor Portal (`/vendor/*`)**: Protected vendor dashboard with sales KPIs, storefront profile editor, full product CRUD, image uploads (up to 5 images per product, MIME + magic-byte validated), explicit **Publish Now** on-demand revalidation, and incoming order status management (cancelling restores stock atomically).
- **Admin Console (`/admin/*`)**: Protected platform overview, vendor approval/suspension, listing moderation, review deletion, and live aggregate PostgreSQL reports.
- **Concurrency-Safe Reservations**: Atomic conditional `UPDATE products SET stock = stock - $qty WHERE id = $id AND stock >= $qty AND status = 'PUBLISHED'` inside a PostgreSQL transaction ensures two simultaneous buyers can never over-reserve the last remaining unit.
- **Security**: `bcryptjs` password hashing, HMAC-SHA256 signed HTTP-only `SameSite=Lax` cookies (`Secure` in production), two-level route protection (`src/middleware.ts` + DB-backed role/ownership checks in every protected Server Component, Server Action, and Route Handler), strict `next` open-redirect sanitization, login rate limiting, Zod validation, and secret-protected cache invalidation.
- **SEO & Performance**: `generateMetadata`, `sitemap.ts`, `robots.ts`, JSON-LD `Product` structured data, `next/font/google`, `next/image`, composite database indexes, batched N+1-free rating queries, keyset cursor pagination, streaming `<Suspense>` reviews, and CSR live stock polling.

---

## Technology Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js `15.5.31` (App Router, Turbopack dev) |
| UI | React `19.1`, Tailwind CSS `4`, Lucide React |
| Language | TypeScript `5.8` (strict mode) |
| Database | PostgreSQL `16` (Docker Compose with `pg_stat_statements`) |
| ORM | Prisma `6.19.3` with versioned migrations |
| Validation | Zod `3.25` |
| Auth | `bcryptjs` + Web Crypto HMAC-SHA256 HTTP-only cookies |
| Testing | Vitest `3` (unit), Playwright `1.52` (E2E) |
| Bundle Analysis | `@next/bundle-analyzer` |

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js 20+ (tested on Node v24.22.1)
- Docker Desktop (for PostgreSQL 16)

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env.local` (and `.env` for Prisma CLI):
```bash
cp .env.example .env.local
cp .env.example .env
```

Default local variables:
```env
DATABASE_URL="postgresql://campusmart:campusmart_dev_password@localhost:5433/campusmart?schema=public&connection_limit=10"
DIRECT_URL="postgresql://campusmart:campusmart_dev_password@localhost:5433/campusmart?schema=public"
AUTH_SECRET="replace-with-a-strong-random-secret-at-least-32-chars"
REVALIDATE_SECRET="replace-with-a-strong-revalidation-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
UPLOAD_DIR="storage/uploads"
```

### 4. Start PostgreSQL & run migrations
```bash
npm run db:up
npx prisma generate
npm run db:migrate
```

### 5. Seed the database (full assignment scale)
```bash
npm run db:seed
```
Creates: **23 categories**, **50 vendors**, **2,000 products**, **2,000 images**, **500 users**, **5,000 orders**, and **611 reviews**. Scale can be adjusted via `SEED_VENDORS`, `SEED_PRODUCTS`, `SEED_USERS`, `SEED_ORDERS`.

### 6. Start the development server
```bash
npm run dev
```
Open http://localhost:3000

---

## Demo Accounts (Development Only)

All demo accounts share password: **`Demo1234!`**

| Role | Email | Notes |
| --- | --- | --- |
| Admin | `admin@campusmart.edu` | Accesses `/admin`, `/admin/vendors`, `/admin/reports` |
| Vendor | `vendor@campusmart.edu` | Owns `cs-society-merch-desk` (`/s/cs-society-merch-desk`) |
| Buyer | `buyer@campusmart.edu` | Has a completed order on Calculus textbook (eligible to review) |
| Buyer 2 | `buyer2@campusmart.edu` | Has a private order (for cross-buyer 404 testing) |

---

## Commands Reference

```bash
npm run dev                # Start Next.js dev server
npm run build              # Production build
npm run start              # Start production server
npm run typecheck          # TypeScript strict check
npm run lint               # ESLint check
npm test                   # Vitest unit tests
npm run test:concurrency   # Real PostgreSQL 5-way concurrent reservation test
npm run test:e2e           # Playwright E2E tests (requires running server)
npx tsx scripts/benchmark-queries.ts   # EXPLAIN ANALYZE, N+1, and keyset benchmark
npm run db:up              # Start PostgreSQL Docker container
npm run db:down            # Stop PostgreSQL container
npm run db:studio          # Open Prisma Studio
```

---

## API Routes & URL Rules

### Route Handlers
- `GET /api/products?q=&category=&cursor=&min=&max=&sort=&limit=` — Keyset-paginated JSON search
- `GET /api/products/[id]/stock` — Uncached live stock endpoint (`Cache-Control: no-store`)
- `POST /api/revalidate` — Secret-protected on-demand cache invalidation (`x-revalidate-secret` header)
- `GET /api/health` — Application & PostgreSQL connectivity health check
- `POST /api/upload` — Authenticated vendor image upload (JPEG/PNG/WebP, max 2 MB, magic-byte check)
- `GET /api/uploads/[filename]` — Safe serving of uploaded files

### Redirects & Rewrites (`next.config.ts`)
- Permanent redirect (308): `/shop/:id` → `/products/:id`
- Temporary redirect (307): `/old-help/:path*` → `/help/:path*`
- Rewrite: `/s/:slug` → `/vendors/:slug`

---

## Rendering Strategy Summary

| Route | Strategy | Caching / Revalidation |
| --- | --- | --- |
| `/help/[[...slug]]` | SSG | Pre-built at build time via `generateStaticParams` |
| `/`, `/vendors`, `/vendors/[slug]` | ISR | Time-based `revalidate = 60` + cache tags |
| `/products`, `/products/[id]` | ISR + On-demand | `revalidate = 60` + `revalidateTag`/`revalidatePath` on vendor mutations |
| `/categories/[...path]` | ISR | Top-level pre-built; deeper paths generated on first request |
| `/account/*`, `/vendor/*`, `/admin/*` | SSR (dynamic) | `force-dynamic`, per-user session cookies, never cached |
| Live stock badge | CSR | Client polling `/api/products/[id]/stock` (`no-store`) |
| Product reviews | Streamed SSR | `<Suspense>` boundary inside `/products/[id]` |

### Cache Tag Registry (`src/lib/cache-tags.ts`)
- `products`, `product:<id>`, `reviews:<productId>`
- `vendors`, `vendor:<slug>`
- `categories`, `category:<path>`
- `stats`

---

## Deployment

A multi-stage `Dockerfile` is included for container deployments (Railway, Render, Fly.io, Docker host). For Vercel deployments:
1. Provision managed PostgreSQL (Neon or Supabase) with a pooled `DATABASE_URL` and direct `DIRECT_URL`.
2. Set `AUTH_SECRET`, `REVALIDATE_SECRET`, and `NEXT_PUBLIC_SITE_URL` in platform environment variables.
3. Run `npx prisma migrate deploy` and optionally `npm run db:seed`.
4. Note: For serverless deployments with ephemeral filesystems, swap `src/app/api/upload/route.ts` to an object storage adapter (S3, Cloudflare R2, or Vercel Blob).

---

## Documentation & Evidence

- Technical report (PDF-ready): [docs/REPORT.md](docs/REPORT.md)
- Screenshot & demo checklist: [docs/EVIDENCE_CHECKLIST.md](docs/EVIDENCE_CHECKLIST.md)

---

## Known Limitations

- Local disk upload storage (`storage/uploads/`) is used for development without cloud object storage credentials.
- In-memory auth rate limiting is single-instance; production multi-instance deployments should back it with Redis.
- Lighthouse scores and live production deployment URL require a browser audit / external hosting credentials and are documented as pending in the technical report.
