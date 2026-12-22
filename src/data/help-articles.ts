export interface HelpArticle {
  slug: string[];
  title: string;
  category: string;
  summary: string;
  updatedAt: string;
  body: string[];
}

export const HELP_ARTICLES: HelpArticle[] = [
  {
    slug: ["getting-started"],
    title: "Getting Started with CampusMart",
    category: "Basics",
    summary: "Learn how to browse campus listings, create an account, and reserve items safely.",
    updatedAt: "2026-12-01",
    body: [
      "CampusMart connects university students, staff, societies, and small campus shops in a single verified marketplace. Anyone can browse listings, search products, filter by category and price, and view vendor storefronts without signing in.",
      "To save items to a wishlist, reserve stock, or post verified reviews, register a free buyer account with your email address. Vendor accounts can list products, upload up to five images per item, manage stock, and fulfil incoming reservations.",
      "All prices are stored in integer minor units (cents) and displayed transparently. Reservations take place atomically on the server so two buyers can never over-reserve the final remaining unit.",
    ],
  },
  {
    slug: ["orders", "how-reservations-work"],
    title: "How Reservations Work",
    category: "Orders",
    summary: "Step-by-step guide to reserving an item and completing pickup on campus.",
    updatedAt: "2026-12-05",
    body: [
      "When you click Reserve on an available product page, CampusMart runs an atomic conditional stock update inside a PostgreSQL transaction. Stock is decremented only if the product is published and has enough units available.",
      "Your reservation starts in the Reserved state. The vendor reviews incoming orders in their dashboard and confirms your pickup window, moving the order to Confirmed.",
      "Once you inspect and collect the item at the designated campus pickup desk, the vendor marks the order Completed. Completed orders unlock your ability to submit a verified product review.",
    ],
  },
  {
    slug: ["orders", "refunds"],
    title: "Refunds & Cancellations",
    category: "Orders",
    summary: "Policies for cancelling reservations, returning damaged goods, and contacting student affairs.",
    updatedAt: "2026-12-10",
    body: [
      "Buyers may request cancellation of a Reserved order before pickup by contacting the vendor directly. When a vendor cancels a reservation, the item stock is restored automatically so other students can reserve it.",
      "If a collected item does not match its listing description or photos, report the issue within 48 hours through the Student Affairs Marketplace Desk with your Order ID.",
      "Repeated no-shows or fraudulent listings may lead to account warnings or vendor suspension by platform administrators.",
    ],
  },
  {
    slug: ["vendors", "becoming-a-vendor"],
    title: "Becoming a Verified Vendor",
    category: "Vendors",
    summary: "How student societies, campus shops, and individual sellers open a storefront.",
    updatedAt: "2026-12-08",
    body: [
      "Choose 'Vendor / Student Seller' during registration and enter your storefront name and description. Your account starts in Pending Approval status so administrators can verify campus affiliation.",
      "Once approved, your storefront appears in the public Vendor Directory and receives a short shareable URL at /s/<your-slug>.",
      "Vendors can manage listings, adjust inventory, inspect incoming orders, and click 'Publish Now' to trigger immediate on-demand cache invalidation across the catalogue.",
    ],
  },
  {
    slug: ["vendors", "listing-guidelines"],
    title: "Product Listing Guidelines",
    category: "Vendors",
    summary: "Rules for product titles, accurate descriptions, pricing, and image uploads.",
    updatedAt: "2026-12-09",
    body: [
      "Every listing must include a clear title, honest condition notes, accurate campus pickup location, a realistic price, and current stock count.",
      "Vendors may upload up to 5 images per product (JPEG, PNG, or WebP, max 2 MB each). All uploaded files are validated on the server for MIME type, size, and safe filenames.",
      "Prohibited items include hazardous lab chemicals, counterfeit electronics, graded exam solutions, and any items restricted by university policy.",
    ],
  },
  {
    slug: ["safety", "campus-pickup-safety"],
    title: "Campus Pickup Safety",
    category: "Safety",
    summary: "Recommended meeting spots and verification tips for safe handoffs.",
    updatedAt: "2026-12-12",
    body: [
      "Always meet in busy, well-lit campus locations during daytime hours such as the Student Union Lobby, Main Library Terrace, or Academic Block B reception.",
      "Inspect textbooks, electronics, and accessories thoroughly before completing pickup. Keep your reservation Order ID accessible inside /account/orders.",
      "If you encounter suspicious activity or harassment, stop the transaction and alert Campus Security or platform administrators immediately.",
    ],
  },
  {
    slug: ["account", "privacy-and-security"],
    title: "Account Privacy & Security",
    category: "Account",
    summary: "How CampusMart protects your password, session cookies, and private order history.",
    updatedAt: "2026-12-14",
    body: [
      "Passwords are hashed using bcrypt before storage and are never returned to client components or logs. Sessions use signed, HTTP-only, SameSite=Lax cookies.",
      "Your order history and wishlist are rendered dynamically per request and never cached across users. Attempting to access another user's order URL returns a 404 Not Found response.",
      "All redirect parameters (`next`) are validated strictly to allow only internal relative paths, preventing open-redirect phishing attacks.",
    ],
  },
];

export function getHelpArticle(slug?: string[]): HelpArticle | null {
  if (!slug || slug.length === 0) return null;
  const target = slug.join("/");
  return HELP_ARTICLES.find((a) => a.slug.join("/") === target) ?? null;
}

export function getHelpCategories(): { name: string; articles: HelpArticle[] }[] {
  const map = new Map<string, HelpArticle[]>();
  for (const article of HELP_ARTICLES) {
    const existing = map.get(article.category) ?? [];
    existing.push(article);
    map.set(article.category, existing);
  }
  return Array.from(map.entries()).map(([name, articles]) => ({ name, articles }));
}
