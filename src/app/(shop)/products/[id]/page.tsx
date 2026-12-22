import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck, Store } from "lucide-react";
import { getProductById } from "@/lib/queries/marketplace";
import { formatPriceCents, getSiteUrl } from "@/lib/format";
import { ProductGallery } from "@/components/products/product-gallery";
import { LiveStockBadge } from "@/components/products/live-stock-badge";
import { ReservePanel } from "@/components/products/reserve-panel";
import { WishlistHeartClient } from "@/components/products/wishlist-heart-client";
import { ProductCard } from "@/components/products/product-card";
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

  // JSON-LD Product structured data (M2.4 SEO) — escaped to prevent XSS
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

  // Escape JSON-LD to prevent XSS if product title contains <script> tags
  const escapeJsonLd = (obj: unknown): string => {
    return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
  };

  return (
    <div className="space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: escapeJsonLd(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-indigo-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/products" className="hover:text-indigo-600">Products</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href={`/categories/${product.category.path}`} className="hover:text-indigo-600">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="text-slate-900 font-medium truncate max-w-[260px]">
          {product.title}
        </span>
      </nav>

      {/* Main product layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <Link
              href={`/categories/${product.category.path}`}
              className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              {product.category.name}
            </Link>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatPriceCents(product.priceCents)}
              </span>
              {/* CSR Live stock indicator */}
              <LiveStockBadge productId={product.id} initialStock={product.stock} />
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {/* Reservation card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <ReservePanel
              productId={product.id}
              priceCents={product.priceCents}
              initialStock={product.stock}
            />
            <WishlistHeartClient productId={product.id} />
            <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
              Atomic PostgreSQL reservation — prevents over-selling on the last unit.
            </p>
          </div>

          {/* Vendor card */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shrink-0">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Sold by verified vendor</p>
                <Link
                  href={`/vendors/${product.vendor.slug}`}
                  className="text-sm font-bold text-slate-900 hover:text-indigo-700 truncate block"
                >
                  {product.vendor.name}
                </Link>
              </div>
            </div>
            <Link
              href={`/vendors/${product.vendor.slug}`}
              className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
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
            <div className="h-7 w-48 rounded cm-skeleton" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-28 rounded-2xl cm-skeleton" />
              <div className="h-28 rounded-2xl cm-skeleton" />
            </div>
          </div>
        }
      >
        <ProductReviewsSection productId={product.id} />
      </Suspense>

      {/* Related products */}
      {product.relatedProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-slate-900">Related listings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {product.relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
