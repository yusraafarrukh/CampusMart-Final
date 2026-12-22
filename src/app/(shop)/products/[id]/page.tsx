import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Store } from "lucide-react";
import { getProductById } from "@/lib/queries/marketplace";
import { escapeJsonLd, formatPriceCents, getSiteUrl } from "@/lib/format";
import { ProductGallery } from "@/components/products/product-gallery";
import { LiveStockBadge } from "@/components/products/live-stock-badge";
import { ReservePanel } from "@/components/products/reserve-panel";
import { WishlistHeartClient } from "@/components/products/wishlist-heart-client";
import { ProductCard } from "@/components/products/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductReviewsSection } from "./_components/product-reviews";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    return { title: "Product not found" };
  }
  const firstImg = product.images[0]?.url ?? "/images/cat-books.svg";
  const description = product.description.slice(0, 155);
  return {
    title: product.title,
    description,
    openGraph: {
      title: `${product.title} — ${formatPriceCents(product.priceCents)}`,
      description,
      images: [{ url: firstImg, width: 640, height: 480, alt: product.title }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const primaryImage = product.images[0]?.url ?? "/images/cat-books.svg";

  // JSON-LD Product structured data (M2.4 SEO), serialized with < escaped to \u003c
  // so hostile titles can never escape the inline script block (see escapeJsonLd).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: primaryImage.startsWith("http") ? primaryImage : `${siteUrl}${primaryImage}`,
    category: product.category.name,
    brand: {
      "@type": "Brand",
      name: product.vendor.name,
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.id}`,
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: product.vendor.name,
      },
    },
  };

  return (
    <div className="space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: escapeJsonLd(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.category.name, href: `/categories/${product.category.path}` },
          { label: product.title },
        ]}
      />

      {/* Main product layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <Link
              href={`/categories/${product.category.path}`}
              className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100"
            >
              {product.category.name}
            </Link>

            <h1 className="text-2xl leading-tight font-extrabold text-ink sm:text-3xl">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <span className="text-3xl font-extrabold text-ink">
                {formatPriceCents(product.priceCents)}
              </span>
              {/* CSR Live stock indicator */}
              <LiveStockBadge productId={product.id} initialStock={product.stock} />
            </div>
          </div>

          <p className="text-sm leading-relaxed whitespace-pre-line text-ink-muted sm:text-base">
            {product.description}
          </p>

          {/* Reservation card */}
          <div className="space-y-4 rounded-card border border-subtle bg-surface p-5 shadow-card sm:p-6">
            <ReservePanel
              productId={product.id}
              priceCents={product.priceCents}
              initialStock={product.stock}
            />
            <WishlistHeartClient productId={product.id} />
            <p className="inline-flex items-center gap-1.5 text-xs text-ink-subtle">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
              Atomic PostgreSQL reservation — prevents over-selling on the last unit.
            </p>
          </div>

          {/* Vendor card */}
          <div className="flex items-center justify-between gap-4 rounded-card border border-subtle bg-surface-muted p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-card">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-ink-subtle">Sold by verified vendor</p>
                <Link
                  href={`/vendors/${product.vendor.slug}`}
                  className="block truncate text-sm font-bold text-ink transition-colors hover:text-brand-700"
                >
                  {product.vendor.name}
                </Link>
              </div>
            </div>
            <Link
              href={`/vendors/${product.vendor.slug}`}
              className="inline-flex h-11 shrink-0 items-center rounded-control border border-subtle-strong bg-surface px-4 text-xs font-semibold text-ink-muted shadow-card transition-colors hover:bg-surface hover:text-ink"
            >
              Visit store
            </Link>
          </div>
        </div>
      </div>

      {/* Streamed SSR Reviews inside <Suspense> (M2.2) */}
      <Suspense
        fallback={
          <div className="space-y-4" aria-busy="true" aria-label="Loading reviews">
            <div className="cm-skeleton h-7 w-48 rounded-control" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="cm-skeleton h-28 rounded-card" />
              <div className="cm-skeleton h-28 rounded-card" />
            </div>
          </div>
        }
      >
        <ProductReviewsSection productId={product.id} />
      </Suspense>

      {/* Related products */}
      {product.relatedProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-ink">Related listings</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {product.relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
