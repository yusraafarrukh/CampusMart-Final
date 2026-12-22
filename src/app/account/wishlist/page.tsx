import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerWishlist } from "@/lib/queries/private";
import { formatPriceCents } from "@/lib/format";
import { WishlistButton } from "@/components/products/wishlist-button";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Wishlist",
};

export default async function AccountWishlistPage() {
  const user = await requireAuth("/account/wishlist");
  const items = await getBuyerWishlist(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Saved Wishlist</h1>
        <p className="text-sm text-slate-600 mt-1">
          {items.length} saved item{items.length !== 1 ? "s" : ""} ready to reserve anytime.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" aria-hidden="true" />}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product page to keep track of listings you want to buy later."
          actionLabel="Discover listings"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(({ product }) => {
            const img = product.images[0]?.url ?? "/images/cat-books.svg";
            return (
              <article
                key={product.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="relative aspect-[4/3] w-full bg-slate-100 block"
                >
                  <Image
                    src={img}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </Link>
                <div className="p-4 flex flex-1 flex-col gap-3">
                  <div>
                    <p className="text-xs text-slate-500">{product.category.name}</p>
                    <Link
                      href={`/products/${product.id}`}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-700 line-clamp-2 mt-0.5"
                    >
                      {product.title}
                    </Link>
                    <p className="text-base font-extrabold text-slate-900 mt-1.5">
                      {formatPriceCents(product.priceCents)}
                    </p>
                  </div>
                  <div className="mt-auto">
                    <WishlistButton
                      productId={product.id}
                      initialWishlisted={true}
                      isAuthenticated={true}
                      compact
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
