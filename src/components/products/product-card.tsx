import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatPriceCents } from "@/lib/format";
import type { ProductCardDTO } from "@/lib/queries/marketplace";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardDTO;
  priority?: boolean;
}) {
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 3;

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-subtle bg-surface shadow-card transition-all hover:border-brand-300 hover:shadow-raised">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-muted"
      >
        <Image
          src={product.imageUrl}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.isFeatured && (
          <span className="absolute top-3 left-3 rounded-full bg-brand-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-card">
            Featured
          </span>
        )}
        {outOfStock ? (
          <span className="absolute top-3 right-3 rounded-full bg-danger-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-card">
            Sold out
          </span>
        ) : lowStock ? (
          <span className="absolute top-3 right-3 rounded-full bg-warning-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-card">
            Only {product.stock} left
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-ink-subtle">
          <Link
            href={`/categories/${product.category.path}`}
            className="truncate font-medium transition-colors hover:text-brand-600"
          >
            {product.category.name}
          </Link>
          {product.reviewCount > 0 && (
            <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-warning-700">
              <Star className="h-3.5 w-3.5 fill-warning-400 text-warning-400" aria-hidden="true" />
              {product.avgRating.toFixed(1)}
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.id}`}
          className="text-sm leading-snug font-semibold text-ink transition-colors group-hover:text-brand-700 line-clamp-2"
        >
          {product.title}
        </Link>

        <Link
          href={`/vendors/${product.vendor.slug}`}
          className="mt-1 truncate text-xs text-ink-subtle transition-colors hover:text-brand-600"
        >
          by {product.vendor.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-base font-bold text-ink">
            {formatPriceCents(product.priceCents)}
          </span>
          <Link
            href={`/products/${product.id}`}
            className="inline-flex min-h-[32px] items-center rounded-control px-1 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-800"
          >
            View →
          </Link>
        </div>
      </div>
    </article>
  );
}
