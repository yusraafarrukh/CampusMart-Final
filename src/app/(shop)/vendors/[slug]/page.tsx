import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Link2, Store } from "lucide-react";
import { getPublicVendors, getVendorStorefront } from "@/lib/queries/marketplace";
import { formatDate, getVendorStatusLabel } from "@/lib/format";
import { Badge, getVendorStatusBadgeVariant } from "@/components/ui/badge";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/ui/empty-state";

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
      <header className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-sm">
              {vendor.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {vendor.name}
                </h1>
                <Badge variant={getVendorStatusBadgeVariant(vendor.status)}>
                  {getVendorStatusLabel(vendor.status)}
                </Badge>
              </div>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                {vendor.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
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

          <div className="rounded-2xl bg-slate-50 border border-slate-200 px-5 py-3 text-center shrink-0">
            <p className="text-2xl font-extrabold text-slate-900">{vendor.products.length}</p>
            <p className="text-xs text-slate-500">Published items</p>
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
            <h2 className="text-xl font-bold text-slate-900">Storefront catalogue</h2>
            <Link href="/vendors" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
              ← All vendors
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {vendor.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
