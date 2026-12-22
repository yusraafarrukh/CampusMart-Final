import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function attemptAtomicReserve(productId: string, buyerId: string, label: string) {
  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const updated = await tx.$queryRaw<Array<{ id: string; price_cents: number; stock: number }>>`
        UPDATE products
        SET stock = stock - 1, updated_at = NOW()
        WHERE id = ${productId}
          AND stock >= 1
          AND status = 'PUBLISHED'
        RETURNING id, price_cents, stock
      `;

      if (updated.length === 0) {
        return { ok: false as const, label, reason: "OUT_OF_STOCK" };
      }

      const row = updated[0];
      const order = await tx.order.create({
        data: {
          buyerId,
          status: "RESERVED",
          totalCents: row.price_cents,
          notes: `Concurrency test attempt: ${label}`,
          items: {
            create: {
              productId: row.id,
              quantity: 1,
              unitPriceCents: row.price_cents,
            },
          },
        },
        select: { id: true },
      });

      return { ok: true as const, label, orderId: order.id, remainingStock: row.stock };
    });
    return outcome;
  } catch (err) {
    return {
      ok: false as const,
      label,
      reason: err instanceof Error ? err.message : "TX_ERROR",
    };
  }
}

async function main() {
  console.log("=== CampusMart Reservation Concurrency Test (M3.4) ===");

  const [buyer1, buyer2, vendor, category] = await Promise.all([
    prisma.user.findUnique({ where: { email: "buyer@campusmart.edu" } }),
    prisma.user.findUnique({ where: { email: "buyer2@campusmart.edu" } }),
    prisma.vendor.findFirst({ where: { status: "APPROVED" } }),
    prisma.category.findFirst(),
  ]);

  if (!buyer1 || !buyer2 || !vendor || !category) {
    throw new Error("Database must be seeded before running the concurrency test.");
  }

  // Create an isolated single-unit product so we don't mutate demo catalogue data
  const testProduct = await prisma.product.create({
    data: {
      vendorId: vendor.id,
      categoryId: category.id,
      title: "[CONCURRENCY TEST] Final Remaining Unit",
      description: "Temporary product created by scripts/test-concurrency.ts",
      priceCents: 1500,
      stock: 1,
      status: "PUBLISHED",
    },
  });

  console.log(`Created isolated test product ${testProduct.id} with stock = 1`);
  console.log("Firing 5 simultaneous reservation transactions for the final 1 unit...");

  const results = await Promise.all([
    attemptAtomicReserve(testProduct.id, buyer1.id, "Buyer-A"),
    attemptAtomicReserve(testProduct.id, buyer2.id, "Buyer-B"),
    attemptAtomicReserve(testProduct.id, buyer1.id, "Buyer-C"),
    attemptAtomicReserve(testProduct.id, buyer2.id, "Buyer-D"),
    attemptAtomicReserve(testProduct.id, buyer1.id, "Buyer-E"),
  ]);

  const successes = results.filter((r) => r.ok);
  const failures = results.filter((r) => !r.ok);

  const finalProduct = await prisma.product.findUnique({
    where: { id: testProduct.id },
    select: { stock: true },
  });
  const createdOrderCount = await prisma.orderItem.count({
    where: { productId: testProduct.id },
  });

  console.log("Results:", JSON.stringify(results, null, 2));
  console.log(`Successes: ${successes.length} (expected: 1)`);
  console.log(`Failures:  ${failures.length} (expected: 4)`);
  console.log(`Final DB stock: ${finalProduct?.stock} (expected: 0)`);
  console.log(`Orders created: ${createdOrderCount} (expected: 1)`);

  // Cleanup temporary test rows
  const testOrderItems = await prisma.orderItem.findMany({
    where: { productId: testProduct.id },
    select: { orderId: true },
  });
  await prisma.order.deleteMany({
    where: { id: { in: testOrderItems.map((i) => i.orderId) } },
  });
  await prisma.product.delete({ where: { id: testProduct.id } });
  console.log("Cleaned up temporary test records.");

  const passed =
    successes.length === 1 &&
    failures.length === 4 &&
    finalProduct?.stock === 0 &&
    createdOrderCount === 1;

  if (!passed) {
    console.error("FAIL: Concurrency invariant violated!");
    process.exit(1);
  }
  console.log("PASS: Exactly one reservation succeeded and stock never became negative.");
}

main()
  .catch((err) => {
    console.error("Concurrency test failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
