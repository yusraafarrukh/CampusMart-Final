import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FolderTree } from "lucide-react";
import { getCategoryByPath, getTopLevelCategories } from "@/lib/queries/marketplace";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60;
export const dynamicParams = true;

/**
 * Pre-builds top-level categories at build time; deeper catch-all paths
 * (e.g. /categories/books/engineering/mechanics) are generated on first request
 * and cached via ISR (M2.2).
 */
export async function generateStaticParams() {
  try {
    const top = await getTopLevelCategories();
    return top.map((c) => ({ path: c.path.split("/") }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const fullPath = path.join("/");
  const data = await getCategoryByPath(fullPath);
  if (!data) return { title: "Category not found" };
  return {
    title: `${data.category.name} — Category`,
    description:
      data.category.description ||
      `Browse ${data.totalCount} verified campus listings in ${data.category.name}.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const fullPath = path.join("/");
  const data = await getCategoryByPath(fullPath);

  if (!data) {
    notFound();
  }

  const { category, products, totalCount } = data;
  const segments = category.path.split("/");

  return (
    <div className="space-y-8">
      <Breadcrumbs
        label="Category breadcrumb"
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/products" },
          ...segments.map((seg, idx) => ({
            label:
              idx === segments.length - 1
                ? category.name
                : seg.replace(/-/g, " "),
            href:
              idx === segments.length - 1
                ? undefined
                : `/categories/${segments.slice(0, idx + 1).join("/")}`,
          })),
        ]}
      />

      <header className="space-y-4 rounded-panel border border-subtle bg-surface p-7 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold text-ink">{category.name}</h1>
            <p className="max-w-2xl text-sm text-ink-muted">
              {category.description ||
                `Explore verified student listings under ${category.name}.`}
            </p>
          </div>
          <Badge variant="default">{totalCount.toLocaleString()} listings</Badge>
        </div>

        {category.children.length > 0 && (
          <div className="border-t border-subtle pt-3">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-ink-subtle uppercase">
              <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
              Subcategories
            </p>
            <div className="flex flex-wrap gap-2">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/categories/${child.path}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-subtle bg-surface-muted px-4 text-xs font-semibold text-ink-muted transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                >
                  {child.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {products.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="h-6 w-6" aria-hidden="true" />}
          title="No listings in this category yet"
          description="Check back soon or browse the full campus catalogue."
          actionLabel="Explore catalogue"
          actionHref="/products"
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalCount > products.length && (
            <div className="pt-2 text-center">
              <Link
                href={`/products?category=${encodeURIComponent(category.path)}`}
                className="inline-flex h-11 items-center justify-center rounded-control border border-brand-200 bg-brand-50 px-5 text-sm font-semibold text-brand-700 shadow-card transition-colors hover:bg-brand-100"
              >
                View all {totalCount.toLocaleString()} listings in {category.name} →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
