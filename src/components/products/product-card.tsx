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
    <article className="group flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-indigo-200 transition-all">
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 block"
      >
        <Image
          src={product.imageUrl}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          priority={priority}
          className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        {product.isFeatured && (
          <span className="absolute top-3 left-3 rounded-full bg-indigo-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Featured
          </span>
        )}
        {outOfStock ? (
          <span className="absolute top-3 right-3 rounded-full bg-rose-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Sold out
          </span>
        ) : lowStock ? (
          <span className="absolute top-3 right-3 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Only {product.stock} left
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
          <Link
            href={`/categories/${product.category.path}`}
            className="hover:text-indigo-600 truncate font-medium"
          >
            {product.category.name}
          </Link>
          {product.reviewCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {product.avgRating.toFixed(1)}
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.id}`}
          className="text-sm font-semibold text-slate-900 line-clamp-2 group-hover:text-indigo-700 transition-colors leading-snug"
        >
          {product.title}
        </Link>

        <Link
          href={`/vendors/${product.vendor.slug}`}
          className="mt-1 text-xs text-slate-500 hover:text-indigo-600 truncate"
        >
          by {product.vendor.name}
        </Link>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="text-base font-bold text-slate-900">
            {formatPriceCents(product.priceCents)}
          </span>
          <Link
            href={`/products/${product.id}`}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            View →
          </Link>
        </div>
      </div>
    </article>
  );
}
