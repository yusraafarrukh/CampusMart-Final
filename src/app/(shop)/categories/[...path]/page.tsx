import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FolderTree } from "lucide-react";
import { getCategoryByPath, getTopLevelCategories } from "@/lib/queries/marketplace";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/ui/empty-state";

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
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-indigo-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/products" className="hover:text-indigo-600">Categories</Link>
        {segments.map((seg, idx) => {
          const segPath = segments.slice(0, idx + 1).join("/");
          const isLast = idx === segments.length - 1;
          return (
            <span key={segPath} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              {isLast ? (
                <span className="font-semibold text-slate-900 capitalize">{category.name}</span>
              ) : (
                <Link href={`/categories/${segPath}`} className="hover:text-indigo-600 capitalize">
                  {seg.replace(/-/g, " ")}
                </Link>
              )}
            </span>
          );
        })}
      </nav>

      <header className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold text-slate-900">{category.name}</h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {category.description || `Explore verified student listings under ${category.name}.`}
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            {totalCount.toLocaleString()} listings
          </span>
        </div>

        {category.children.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
              Subcategories
            </p>
            <div className="flex flex-wrap gap-2">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/categories/${child.path}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalCount > products.length && (
            <div className="text-center pt-2">
              <Link
                href={`/products?category=${encodeURIComponent(category.path)}`}
                className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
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
