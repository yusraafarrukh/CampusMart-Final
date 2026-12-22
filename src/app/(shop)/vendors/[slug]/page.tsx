import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Link2, Store } from "lucide-react";
import { getPublicVendors, getVendorStorefront } from "@/lib/queries/marketplace";
import { formatDate, getVendorStatusLabel } from "@/lib/format";
import { Badge, getVendorStatusBadgeVariant } from "@/components/ui/badge";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const vendors = await getPublicVendors();
    return vendors.slice(0, 6).map((v) => ({ slug: v.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getVendorStorefront(slug);
  if (!vendor) return { title: "Vendor not found" };
  return {
    title: `${vendor.name} — Storefront`,
    description: vendor.description.slice(0, 155),
    openGraph: {
      title: `${vendor.name} on CampusMart`,
      description: vendor.description.slice(0, 155),
    },
  };
}

export default async function VendorStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await getVendorStorefront(slug);

  if (!vendor) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Breadcrumbs
        label="Vendor breadcrumb"
        items={[
          { label: "Home", href: "/" },
          { label: "Vendors", href: "/vendors" },
          { label: vendor.name },
        ]}
      />

      <header className="rounded-panel border border-subtle bg-surface p-7 shadow-card sm:p-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-card bg-gradient-to-br from-brand-600 to-accent-500 text-xl font-extrabold text-white shadow-card">
              {vendor.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
                  {vendor.name}
                </h1>
                <Badge variant={getVendorStatusBadgeVariant(vendor.status)}>
                  {getVendorStatusLabel(vendor.status)}
                </Badge>
              </div>
              <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
                {vendor.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-ink-subtle">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Joined {formatDate(vendor.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Short URL: /s/{vendor.slug}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-card border border-subtle bg-surface-muted px-5 py-3 text-center shadow-card">
            <p className="text-2xl font-extrabold text-ink">{vendor.products.length}</p>
            <p className="text-xs text-ink-subtle">Published items</p>
          </div>
        </div>
      </header>

      {vendor.products.length === 0 ? (
        <EmptyState
          icon={<Store className="h-6 w-6" aria-hidden="true" />}
          title="No published items yet"
          description="This storefront has not published any listings yet. Check back soon!"
          actionLabel="Browse other vendors"
          actionHref="/vendors"
        />
      ) : (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-ink">Storefront catalogue</h2>
            <Link
              href="/vendors"
              className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-800"
            >
              ← All vendors
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {vendor.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
