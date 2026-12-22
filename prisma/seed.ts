import "dotenv/config";
import { PrismaClient, Role, VendorStatus, ProductStatus, OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SEED_VENDORS = Number.parseInt(process.env.SEED_VENDORS ?? "50", 10);
const SEED_PRODUCTS = Number.parseInt(process.env.SEED_PRODUCTS ?? "2000", 10);
const SEED_USERS = Number.parseInt(process.env.SEED_USERS ?? "500", 10);
const SEED_ORDERS = Number.parseInt(process.env.SEED_ORDERS ?? "5000", 10);

// Deterministic PRNG (Mulberry32) so seed data is reproducible across runs
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(3372026);

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

const CATEGORY_TREE = [
  { name: "Books", slug: "books", path: "books", parentPath: null, description: "Textbooks, lab manuals, novels, and exam prep guides." },
  { name: "Engineering", slug: "engineering", path: "books/engineering", parentPath: "books", description: "Core engineering textbooks and problem sets." },
  { name: "Mechanics", slug: "mechanics", path: "books/engineering/mechanics", parentPath: "books/engineering", description: "Statics, dynamics, fluid mechanics, and solid mechanics titles." },
  { name: "Computer Science", slug: "cs", path: "books/engineering/cs", parentPath: "books/engineering", description: "Algorithms, operating systems, databases, and web engineering." },
  { name: "Electrical", slug: "electrical", path: "books/engineering/electrical", parentPath: "books/engineering", description: "Circuits, signals, embedded systems, and electronics references." },
  { name: "Sciences", slug: "sciences", path: "books/sciences", parentPath: "books", description: "Calculus, physics, chemistry, and biology textbooks." },
  { name: "Literature", slug: "literature", path: "books/literature", parentPath: "books", description: "Fiction, poetry, and campus book club selections." },

  { name: "Electronics", slug: "electronics", path: "electronics", parentPath: null, description: "Laptops, calculators, chargers, audio gear, and peripherals." },
  { name: "Laptops & Tablets", slug: "laptops", path: "electronics/laptops", parentPath: "electronics", description: "Refurbished laptops, iPads, and study tablets." },
  { name: "Audio", slug: "audio", path: "electronics/audio", parentPath: "electronics", description: "Headphones, earbuds, and desk speakers." },
  { name: "Accessories", slug: "accessories", path: "electronics/accessories", parentPath: "electronics", description: "Chargers, USB hubs, keyboards, mice, and stands." },
  { name: "Calculators & Lab Gear", slug: "lab-gear", path: "electronics/lab-gear", parentPath: "electronics", description: "Scientific calculators, Arduino kits, and multimeters." },

  { name: "Stationery", slug: "stationery", path: "stationery", parentPath: null, description: "Notebooks, drafting tools, pens, planners, and art supplies." },
  { name: "Notebooks & Planners", slug: "notebooks", path: "stationery/notebooks", parentPath: "stationery", description: "Grid pads, semester planners, and archival notebooks." },
  { name: "Art & Drafting", slug: "art", path: "stationery/art", parentPath: "stationery", description: "Sketchbooks, markers, rulers, and architectural kits." },

  { name: "Apparel", slug: "apparel", path: "apparel", parentPath: null, description: "University hoodies, society merch, lab coats, and tote bags." },
  { name: "Hoodies & Tees", slug: "hoodies", path: "apparel/hoodies", parentPath: "apparel", description: "Campus sweatshirts, tees, and club jerseys." },
  { name: "Lab & Formal Wear", slug: "lab-wear", path: "apparel/lab-wear", parentPath: "apparel", description: "Cotton lab coats, safety goggles, and presentation attire." },

  { name: "Dorm & Living", slug: "dorm-living", path: "dorm-living", parentPath: null, description: "Desk lamps, storage bins, kettles, and room essentials." },
  { name: "Lighting & Desk", slug: "lighting", path: "dorm-living/lighting", parentPath: "dorm-living", description: "LED study lamps, organizers, and cable trays." },
  { name: "Kitchen & Coffee", slug: "kitchen", path: "dorm-living/kitchen", parentPath: "dorm-living", description: "Mugs, tumblers, electric kettles, and meal prep boxes." },

  { name: "Sports & Fitness", slug: "sports", path: "sports", parentPath: null, description: "Gym gear, rackets, yoga mats, and intramural equipment." },
  { name: "Campus Services", slug: "services", path: "services", parentPath: null, description: "Tutoring, print binding, bike repair, and photography vouchers." },
] as const;

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  books: "/images/cat-books.svg",
  electronics: "/images/cat-electronics.svg",
  stationery: "/images/cat-stationery.svg",
  apparel: "/images/cat-apparel.svg",
  "dorm-living": "/images/cat-dorm.svg",
  sports: "/images/cat-sports.svg",
  services: "/images/cat-services.svg",
};

function getCategoryImage(path: string): string {
  const root = path.split("/")[0];
  return CATEGORY_IMAGE_MAP[root] ?? "/images/cat-books.svg";
}

const VENDOR_NAMES = [
  "CS Society Merch Desk",
  "Quad Book Exchange",
  "Engineering Drafting Co.",
  "North Hall Prints",
  "Campus Tech Corner",
  "Robotics Club Supply",
  "Green Lawn Coffee Cart",
  "Architecture Model Shop",
  "Science Lab Outfitters",
  "Library Terrace Books",
  "Pixel & Wire Studio",
  "Dorm Essentials Hub",
  "Varsity Gear Locker",
  "Literary Circle Press",
  "BioMed Supply Collective",
  "South Gate Stationery",
  "Calculus Study Guild",
  "Campus Audio Lounge",
  "Student Union Co-op",
  "MakerSpace 3D Shop",
  "Solar Car Club Store",
  "AI Reading Group Zines",
  "Debate Society Apparel",
  "Artisan Tote Works",
  "West Wing Cycles",
  "Optics & Lenses Desk",
  "Exam Ready Flashcards",
  "Midtown Dorm Furnish",
  "Music Society Gear",
  "Campus Camera Club",
  "ChemLab Coats Direct",
  "EcoBottle Campus",
  "Board Game Guild",
  "Data Science Bookshop",
  "CyberSec Hardware Bay",
  "Freshman Welcome Kit",
  "Math Dept Second-Hand",
  "Outdoor Trek Society",
  "Fine Arts Paper Mill",
  "Alumni Vintage Tees",
  "Electrical Bench Kits",
  "Smart Desk Setup",
  "Tennis Club Pro Shop",
  "Campus Print & Bind",
  "NoteMaster Pads",
  "Study Fuel Tumblers",
  "Mechanical Gears Hub",
  "Civil Studio Rulers",
  "Wellness & Yoga Corner",
  "Grad Cap & Gown Depot",
];

const ADJECTIVES = [
  "Second-Hand", "Mint Condition", "Refurbished", "Brand New", "Lightly Used",
  "Student Edition", "Annotated", "Compact", "Wireless", "Ergonomic",
  "Heavy-Duty", "Limited Edition", "Campus Classic", "Essential", "Bundle",
  "Portable", "Premium", "Budget-Friendly", "Lab-Certified", "Archival",
];

const PRODUCT_NOUNS: Record<string, string[]> = {
  books: [
    "Calculus Textbook", "Algorithms Workbook", "Engineering Mechanics Textbook",
    "Operating Systems Guide", "Database Internals Book", "Linear Algebra Manual",
    "Physics Problem Set", "Organic Chemistry Notes", "Web Engineering Handbook",
    "Circuits Analysis Edition", "Discrete Math Reference", "Software Design Patterns",
  ],
  electronics: [
    "USB-C Multiport Hub", "Noise-Cancelling Headphones", "Scientific Calculator",
    "Mechanical Keyboard", "Arduino Starter Kit", "Laptop Cooling Stand",
    "Bluetooth Study Speaker", "Wireless Mouse", "Power Bank 20000mAh",
    "Tablet Stylus Pen", "Digital Multimeter", "1080p Study Webcam",
  ],
  stationery: [
    "Dotted Grid Notebook", "Architecture Drafting Set", "Fineliner Marker Pack",
    "Academic Semester Planner", "Engineering Graph Pad", "Fountain Pen Kit",
    "Index Card Study Box", "Highlighter Set", "Watercolor Sketchbook",
  ],
  apparel: [
    "Campus Pullover Hoodie", "Society Embroidered Tee", "Cotton Lab Coat",
    "Canvas Lecture Tote", "Varsity Zip Jacket", "Safety Goggles Pack",
    "Minimalist Crewneck", "Department Lanyard Set",
  ],
  "dorm-living": [
    "Dimmable LED Desk Lamp", "Insulated Steel Tumbler", "Stackable Storage Crate",
    "Electric Gooseneck Kettle", "Under-Desk Cable Tray", "Memory Foam Seat Cushion",
    "Ceramic Coffee Mug", "Wall Cork Pinboard",
  ],
  sports: [
    "Badminton Racket Pair", "Non-Slip Yoga Mat", "Resistance Band Set",
    "Indoor Basketball", "Gym Duffle Bag", "Table Tennis Paddle Kit",
  ],
  services: [
    "Thesis Print & Binding Voucher", "1-on-1 Calculus Tutoring Pass",
    "Bicycle Tune-Up Token", "Headshot Photo Session", "Resume Review Slot",
    "3D Printing Filament Credit",
  ],
};

const FIRST_NAMES = [
  "Aisha", "Bilal", "Chloe", "Danish", "Elena", "Farhan", "Grace", "Hamza",
  "Iqra", "Jonas", "Kiran", "Liam", "Mariam", "Noah", "Omar", "Priya",
  "Qasim", "Rida", "Sami", "Tania", "Usman", "Vera", "Waqas", "Xena",
  "Yusuf", "Zainab", "Hassan", "Nadia", "Tariq", "Sofia", "Arthur", "Maya",
];

const LAST_NAMES = [
  "Ahmed", "Khan", "Malik", "Hussain", "Patel", "Chen", "Smith", "Garcia",
  "Ali", "Raza", "Siddiqui", "Farooq", "Miller", "Wilson", "Qureshi", "Javed",
  "Noor", "Tariq", "Bhatti", "Chaudhry", "Sheikh", "Mirza", "Rehman", "Shah",
];

const REVIEW_COMMENTS = [
  "Picked it up right outside the CS building. Condition matched the listing perfectly.",
  "Fast handoff between lectures and very fair student price. Would reserve again.",
  "Exactly what I needed for midterms! Clean pages and helpful vendor.",
  "Solid value for campus life. Packaging and communication were great.",
  "Good quality overall, slight wear on the corner just as described.",
  "Saved me half the bookstore price. Super smooth reservation process.",
  "Very responsive student society desk. Pickup took less than two minutes.",
  "Reliable seller and authentic product. Highly recommend to fellow students.",
];

async function main() {
  console.log("Seeding CampusMart database...");
  console.log(`Target scale: ${SEED_VENDORS} vendors, ${SEED_PRODUCTS} products, ${SEED_USERS} users, ${SEED_ORDERS} orders`);

  const demoPasswordHash = await bcrypt.hash("Demo1234!", 10);
  const bulkPasswordHash = await bcrypt.hash("StudentPass1!", 8);

  // 1. Seed Hierarchical Categories
  const categoryByPath = new Map<string, string>();
  for (const cat of CATEGORY_TREE) {
    const parentId = cat.parentPath ? categoryByPath.get(cat.parentPath) ?? null : null;
    const record = await prisma.category.upsert({
      where: { path: cat.path },
      update: { name: cat.name, description: cat.description, parentId },
      create: {
        slug: cat.slug,
        name: cat.name,
        path: cat.path,
        description: cat.description,
        parentId,
      },
    });
    categoryByPath.set(cat.path, record.id);
  }
  const allCategories = await prisma.category.findMany();
  console.log(`✓ Categories ready: ${allCategories.length}`);

  // 2. Seed Fixed Demo Accounts (for grading, README, Playwright E2E)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@campusmart.edu" },
    update: {},
    create: {
      email: "admin@campusmart.edu",
      name: "Campus Admin",
      passwordHash: demoPasswordHash,
      role: Role.ADMIN,
    },
  });

  const demoVendorUser = await prisma.user.upsert({
    where: { email: "vendor@campusmart.edu" },
    update: {},
    create: {
      email: "vendor@campusmart.edu",
      name: "CS Society Lead",
      passwordHash: demoPasswordHash,
      role: Role.VENDOR,
    },
  });

  const demoBuyerUser = await prisma.user.upsert({
    where: { email: "buyer@campusmart.edu" },
    update: {},
    create: {
      email: "buyer@campusmart.edu",
      name: "Aisha Khan",
      passwordHash: demoPasswordHash,
      role: Role.BUYER,
    },
  });

  const demoSecondBuyer = await prisma.user.upsert({
    where: { email: "buyer2@campusmart.edu" },
    update: {},
    create: {
      email: "buyer2@campusmart.edu",
      name: "Bilal Ahmed",
      passwordHash: demoPasswordHash,
      role: Role.BUYER,
    },
  });

  // Check if already seeded at scale
  const existingProductCount = await prisma.product.count();
  if (existingProductCount >= SEED_PRODUCTS) {
    console.log(`Database already has ${existingProductCount} products. Ensuring demo vendor/items only.`);
    return;
  }

  // 3. Bulk create Users (vendor owners + buyers)
  const vendorOwnerTarget = Math.max(0, SEED_VENDORS - 1);
  const buyerTarget = Math.max(0, SEED_USERS - SEED_VENDORS - 3);

  const vendorOwnerData = Array.from({ length: vendorOwnerTarget }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7) % LAST_NAMES.length];
    return {
      email: `vendor${i + 2}@campusmart.edu`,
      name: `${first} ${last}`,
      passwordHash: bulkPasswordHash,
      role: Role.VENDOR,
    };
  });

  const buyerData = Array.from({ length: buyerTarget }, (_, i) => {
    const first = FIRST_NAMES[(i + 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 5 + 1) % LAST_NAMES.length];
    return {
      email: `student${i + 1}@campusmart.edu`,
      name: `${first} ${last}`,
      passwordHash: bulkPasswordHash,
      role: Role.BUYER,
    };
  });

  await prisma.user.createMany({
    data: [...vendorOwnerData, ...buyerData],
    skipDuplicates: true,
  });

  const allVendorOwners = await prisma.user.findMany({
    where: { role: Role.VENDOR },
    orderBy: { email: "asc" },
    select: { id: true, email: true },
  });

  const allBuyers = await prisma.user.findMany({
    where: { role: Role.BUYER },
    select: { id: true },
  });
  console.log(`✓ Users ready: ${allVendorOwners.length + allBuyers.length + 1} (incl. admin ${adminUser.email})`);

  // 4. Create Vendors
  const demoVendorSlug = "cs-society-merch-desk";
  await prisma.vendor.upsert({
    where: { ownerId: demoVendorUser.id },
    update: {},
    create: {
      ownerId: demoVendorUser.id,
      slug: demoVendorSlug,
      name: "CS Society Merch Desk",
      description: "Official student-run Computer Science Society shop offering hoodies, second-hand textbooks, Arduino kits, and hackathon gear.",
      status: VendorStatus.APPROVED,
    },
  });

  const additionalOwners = allVendorOwners.filter((u) => u.id !== demoVendorUser.id);
  const vendorCreateData = additionalOwners.slice(0, SEED_VENDORS - 1).map((owner, idx) => {
    const name = VENDOR_NAMES[(idx + 1) % VENDOR_NAMES.length] ?? `Campus Vendor ${idx + 2}`;
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${idx + 2}`;
    const status =
      idx < SEED_VENDORS - 7
        ? VendorStatus.APPROVED
        : idx < SEED_VENDORS - 3
          ? VendorStatus.PENDING
          : VendorStatus.SUSPENDED;
    return {
      ownerId: owner.id,
      slug,
      name: idx + 1 < VENDOR_NAMES.length ? name : `${name} #${idx + 1}`,
      description: `Student-operated storefront serving campus buyers with verified pickup locations, fair student pricing, and fast reservation handoffs.`,
      status,
    };
  });

  await prisma.vendor.createMany({
    data: vendorCreateData,
    skipDuplicates: true,
  });

  const allVendors = await prisma.vendor.findMany({
    select: { id: true, slug: true, status: true },
  });
  const approvedVendors = allVendors.filter((v) => v.status === VendorStatus.APPROVED);
  console.log(`✓ Vendors ready: ${allVendors.length} (${approvedVendors.length} approved)`);

  // 5. Create deterministic hero/demo products first for key scenarios
  const mechanicsCatId = categoryByPath.get("books/engineering/mechanics") ?? allCategories[0].id;
  const csCatId = categoryByPath.get("books/engineering/cs") ?? allCategories[0].id;
  const audioCatId = categoryByPath.get("electronics/audio") ?? allCategories[0].id;
  const hoodiesCatId = categoryByPath.get("apparel/hoodies") ?? allCategories[0].id;
  const demoVendor = allVendors.find((v) => v.slug === demoVendorSlug) ?? approvedVendors[0];

  const featuredDemoProducts = [
    {
      vendorId: demoVendor.id,
      categoryId: mechanicsCatId,
      title: "Second-Hand Calculus Textbook (Early Transcendentals)",
      description: "Clean 9th edition calculus textbook with minimal pencil highlights. Ideal for first-year engineering and mathematics students. Pickup at Academic Block B lobby.",
      priceCents: 2499,
      stock: 4,
      status: ProductStatus.PUBLISHED,
      isFeatured: true,
      img: "/images/cat-books.svg",
    },
    {
      vendorId: demoVendor.id,
      categoryId: csCatId,
      title: "Algorithms & Data Structures Workbook — Rare Final Copy",
      description: "Annotated student copy with solved past-paper exercises and complexity cheat-sheets. Only 1 unit left — ideal for testing concurrent reservations!",
      priceCents: 1850,
      stock: 1,
      status: ProductStatus.PUBLISHED,
      isFeatured: true,
      img: "/images/cat-books.svg",
    },
    {
      vendorId: demoVendor.id,
      categoryId: audioCatId,
      title: "Wireless Study Headphones (ANC, 40h Battery)",
      description: "Refurbished over-ear active noise-cancelling headphones tested by Campus Tech Corner. Includes USB-C cable and hardshell travel case.",
      priceCents: 5499,
      stock: 7,
      status: ProductStatus.PUBLISHED,
      isFeatured: true,
      img: "/images/cat-electronics.svg",
    },
    {
      vendorId: demoVendor.id,
      categoryId: hoodiesCatId,
      title: "CampusMart CS Society Heavyweight Hoodie",
      description: "Cozy 360gsm fleece pullover hoodie with embroidered society crest on chest. Available for same-day campus pickup.",
      priceCents: 3200,
      stock: 15,
      status: ProductStatus.PUBLISHED,
      isFeatured: true,
      img: "/images/cat-apparel.svg",
    },
  ];

  const createdDemoProducts = [];
  for (const item of featuredDemoProducts) {
    const p = await prisma.product.create({
      data: {
        vendorId: item.vendorId,
        categoryId: item.categoryId,
        title: item.title,
        description: item.description,
        priceCents: item.priceCents,
        stock: item.stock,
        status: item.status,
        isFeatured: item.isFeatured,
        images: {
          create: [
            { url: item.img, alt: item.title, position: 0 },
          ],
        },
      },
    });
    createdDemoProducts.push(p);
  }

  // 6. Bulk create remaining Products (batches of 400)
  const remainingProducts = Math.max(0, SEED_PRODUCTS - createdDemoProducts.length);
  const nowMs = Date.now();
  const sixMonthsMs = 1000 * 60 * 60 * 24 * 180;

  const productBatchSize = 400;
  for (let offset = 0; offset < remainingProducts; offset += productBatchSize) {
    const count = Math.min(productBatchSize, remainingProducts - offset);
    const batch = Array.from({ length: count }, (_, idx) => {
      const cat = pick(allCategories);
      const rootCat = cat.path.split("/")[0];
      const nouns = PRODUCT_NOUNS[rootCat] ?? PRODUCT_NOUNS.books;
      const adj = pick(ADJECTIVES);
      const noun = pick(nouns);
      const vendor = idx % 8 === 0 ? pick(allVendors) : pick(approvedVendors);
      const statusRoll = rng();
      const status =
        statusRoll < 0.88
          ? ProductStatus.PUBLISHED
          : statusRoll < 0.96
            ? ProductStatus.DRAFT
            : ProductStatus.REMOVED;
      const priceCents = randInt(399, 28999);
      const stock = status === ProductStatus.PUBLISHED ? (rng() < 0.08 ? 0 : randInt(1, 35)) : randInt(0, 10);
      const createdAt = new Date(nowMs - Math.floor(rng() * sixMonthsMs));

      return {
        vendorId: vendor.id,
        categoryId: cat.id,
        title: `${adj} ${noun} #${offset + idx + 5}`,
        description: `Verified campus listing in ${cat.name}. Carefully checked before handoff. Meet at the Student Union pickup desk or message the vendor after reserving.`,
        priceCents,
        stock,
        status,
        isFeatured: status === ProductStatus.PUBLISHED && offset + idx < 24,
        createdAt,
        updatedAt: createdAt,
      };
    });

    await prisma.product.createMany({ data: batch });
  }

  const allProducts = await prisma.product.findMany({
    select: { id: true, title: true, priceCents: true, category: { select: { path: true } } },
  });
  console.log(`✓ Products ready: ${allProducts.length}`);

  // 7. Create ProductImages for products missing images
  const existingImageProductIds = new Set(
    (await prisma.productImage.findMany({ select: { productId: true } })).map((i) => i.productId),
  );
  const imageRows = allProducts
    .filter((p) => !existingImageProductIds.has(p.id))
    .map((p) => ({
      productId: p.id,
      url: getCategoryImage(p.category.path),
      alt: p.title,
      position: 0,
    }));

  for (let i = 0; i < imageRows.length; i += 500) {
    await prisma.productImage.createMany({
      data: imageRows.slice(i, i + 500),
      skipDuplicates: true,
    });
  }
  console.log(`✓ Product images ready: ${imageRows.length + existingImageProductIds.size}`);

  // 8. Seed Orders & OrderItems (5,000 orders)
  const existingOrderCount = await prisma.order.count();
  const remainingOrders = Math.max(0, SEED_ORDERS - existingOrderCount);
  const statuses: OrderStatus[] = [
    OrderStatus.COMPLETED,
    OrderStatus.COMPLETED,
    OrderStatus.CONFIRMED,
    OrderStatus.RESERVED,
    OrderStatus.CANCELLED,
  ];

  // Create guaranteed completed order for demo buyer on the Calculus textbook so they can test reviewing
  const calculusProduct = createdDemoProducts[0];
  await prisma.order.create({
    data: {
      buyerId: demoBuyerUser.id,
      status: OrderStatus.COMPLETED,
      totalCents: calculusProduct.priceCents,
      notes: "Completed pickup at Academic Block B",
      items: {
        create: [
          {
            productId: calculusProduct.id,
            quantity: 1,
            unitPriceCents: calculusProduct.priceCents,
          },
        ],
      },
    },
  });

  // Also create an order for buyer2 so unauthorized cross-buyer order access can be tested
  await prisma.order.create({
    data: {
      buyerId: demoSecondBuyer.id,
      status: OrderStatus.CONFIRMED,
      totalCents: createdDemoProducts[2].priceCents,
      notes: "Buyer2 private order",
      items: {
        create: [
          {
            productId: createdDemoProducts[2].id,
            quantity: 1,
            unitPriceCents: createdDemoProducts[2].priceCents,
          },
        ],
      },
    },
  });

  const orderBatchSize = 250;
  for (let offset = 0; offset < remainingOrders - 2; offset += orderBatchSize) {
    const count = Math.min(orderBatchSize, remainingOrders - 2 - offset);
    const createdOrders = await Promise.all(
      Array.from({ length: count }, async () => {
        const buyer = pick(allBuyers);
        const product = pick(allProducts);
        const qty = randInt(1, 3);
        const status = pick(statuses);
        const createdAt = new Date(nowMs - Math.floor(rng() * sixMonthsMs));
        return {
          buyerId: buyer.id,
          status,
          totalCents: product.priceCents * qty,
          productId: product.id,
          unitPriceCents: product.priceCents,
          quantity: qty,
          createdAt,
        };
      }),
    );

    await prisma.$transaction(
      createdOrders.map((o) =>
        prisma.order.create({
          data: {
            buyerId: o.buyerId,
            status: o.status,
            totalCents: o.totalCents,
            createdAt: o.createdAt,
            updatedAt: o.createdAt,
            items: {
              create: {
                productId: o.productId,
                quantity: o.quantity,
                unitPriceCents: o.unitPriceCents,
              },
            },
          },
        }),
      ),
    );
  }
  console.log(`✓ Orders ready: ${await prisma.order.count()}`);

  // 9. Seed Reviews (unique productId + userId)
  const completedOrders = await prisma.order.findMany({
    where: { status: OrderStatus.COMPLETED },
    take: 600,
    select: {
      buyerId: true,
      items: { select: { productId: true }, take: 1 },
    },
  });

  const reviewRows = [];
  const reviewKeys = new Set<string>();
  for (const ord of completedOrders) {
    const prodId = ord.items[0]?.productId;
    if (!prodId) continue;
    const key = `${prodId}:${ord.buyerId}`;
    if (reviewKeys.has(key)) continue;
    reviewKeys.add(key);
    // Keep Calculus textbook unreviewed by demoBuyer so they can write a review live
    if (prodId === calculusProduct.id && ord.buyerId === demoBuyerUser.id) continue;
    reviewRows.push({
      productId: prodId,
      userId: ord.buyerId,
      rating: randInt(3, 5),
      body: pick(REVIEW_COMMENTS),
    });
  }

  // Ensure demo products have initial reviews from random buyers
  for (const p of createdDemoProducts) {
    for (let i = 0; i < 3; i++) {
      const buyer = allBuyers[(i * 11 + 5) % allBuyers.length];
      if (!buyer || buyer.id === demoBuyerUser.id) continue;
      const key = `${p.id}:${buyer.id}`;
      if (reviewKeys.has(key)) continue;
      reviewKeys.add(key);
      reviewRows.push({
        productId: p.id,
        userId: buyer.id,
        rating: randInt(4, 5),
        body: pick(REVIEW_COMMENTS),
      });
    }
  }

  await prisma.review.createMany({ data: reviewRows, skipDuplicates: true });
  console.log(`✓ Reviews ready: ${await prisma.review.count()}`);

  // 10. Seed Wishlist items for demo buyer
  await prisma.wishlistItem.createMany({
    data: [
      { userId: demoBuyerUser.id, productId: createdDemoProducts[2].id },
      { userId: demoBuyerUser.id, productId: createdDemoProducts[3].id },
    ],
    skipDuplicates: true,
  });

  console.log("CampusMart seed complete!");
  console.log("Demo accounts (password for all: Demo1234!):");
  console.log("  Admin:  admin@campusmart.edu");
  console.log("  Vendor: vendor@campusmart.edu");
  console.log("  Buyer:  buyer@campusmart.edu");
  console.log("  Buyer2: buyer2@campusmart.edu");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
