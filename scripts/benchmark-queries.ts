import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function explain(label: string, sql: string) {
  console.log(`\n--- ${label} ---`);
  const rows = await prisma.$queryRawUnsafe<Array<{ "QUERY PLAN": string }>>(
    `EXPLAIN (ANALYZE, BUFFERS) ${sql}`,
  );
  for (const row of rows) {
    console.log(row["QUERY PLAN"]);
  }
}

async function main() {
  console.log("=== CampusMart DB Performance & Query Analysis (M4.1) ===");

  const counts = await Promise.all([
    prisma.vendor.count(),
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.count(),
    prisma.review.count(),
  ]);
  console.log(
    `Row counts -> vendors: ${counts[0]}, products: ${counts[1]}, users: ${counts[2]}, orders: ${counts[3]}, reviews: ${counts[4]}`,
  );

  // 1. Catalogue sorted newest with status filter (uses composite index)
  await explain(
    "Query 1: Published catalogue page (newest, composite index)",
    `SELECT id, title, price_cents, stock, created_at FROM products WHERE status = 'PUBLISHED' ORDER BY created_at DESC, id DESC LIMIT 12`,
  );

  // 2. Category + price range filter
  const firstCat = await prisma.category.findFirst({ where: { path: "books/engineering" } });
  if (firstCat) {
    await explain(
      "Query 2: Category + price range filter",
      `SELECT id, title, price_cents FROM products WHERE status = 'PUBLISHED' AND category_id = '${firstCat.id}' AND price_cents BETWEEN 1000 AND 8000 ORDER BY price_cents ASC, id ASC LIMIT 12`,
    );
  }

  // 3. Buyer order history lookup
  const buyer = await prisma.user.findUnique({ where: { email: "buyer@campusmart.edu" } });
  if (buyer) {
    await explain(
      "Query 3: Buyer order history (buyer_id, created_at DESC)",
      `SELECT id, status, total_cents, created_at FROM orders WHERE buyer_id = '${buyer.id}' ORDER BY created_at DESC LIMIT 20`,
    );
  }

  // 4. Deep-page OFFSET vs Keyset pagination comparison
  await explain(
    "Deep Pagination A: OFFSET 1500 LIMIT 12",
    `SELECT id, title, created_at FROM products WHERE status = 'PUBLISHED' ORDER BY created_at DESC, id DESC OFFSET 1500 LIMIT 12`,
  );

  const cursorRow = await prisma.product.findFirst({
    where: { status: "PUBLISHED" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: 1499,
    select: { id: true, createdAt: true },
  });
  if (cursorRow) {
    await explain(
      "Deep Pagination B: Keyset cursor past row 1500 LIMIT 12",
      `SELECT id, title, created_at FROM products WHERE status = 'PUBLISHED' AND (created_at, id) < ('${cursorRow.createdAt.toISOString()}', '${cursorRow.id}') ORDER BY created_at DESC, id DESC LIMIT 12`,
    );
  }

  // 5. N+1 Demonstration vs Batched GROUP BY
  console.log("\n--- N+1 Query Count Comparison (12 product cards + avg rating) ---");
  let n1Queries = 0;
  const pageProducts = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    take: 12,
    select: { id: true, vendorId: true },
  });
  n1Queries += 1;

  const t0 = Date.now();
  for (const p of pageProducts) {
    await prisma.vendor.findUnique({ where: { id: p.vendorId }, select: { name: true } });
    await prisma.review.aggregate({ where: { productId: p.id }, _avg: { rating: true } });
    n1Queries += 2;
  }
  const n1Duration = Date.now() - t0;

  const t1 = Date.now();
  await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    take: 12,
    select: { id: true, vendor: { select: { name: true } } },
  });
  await prisma.review.groupBy({
    by: ["productId"],
    where: { productId: { in: pageProducts.map((p) => p.id) } },
    _avg: { rating: true },
  });
  const batchedDuration = Date.now() - t1;

  console.log(`Naive N+1 approach:  ${n1Queries} SQL queries in ${n1Duration} ms`);
  console.log(`Batched approach:    2 SQL queries in ${batchedDuration} ms`);
}

main()
  .catch((err) => {
    console.error("Benchmark failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
