import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerWishlist } from "@/lib/queries/private";
import { formatPriceCents } from "@/lib/format";
import { WishlistButton } from "@/components/products/wishlist-button";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";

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
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Saved Wishlist</h1>
        <p className="mt-1 text-sm text-ink-muted">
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ product }) => {
            const img = product.images[0]?.url ?? "/images/cat-books.svg";
            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-card border border-subtle bg-surface shadow-card"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="relative block aspect-[4/3] w-full bg-surface-muted"
                >
                  <Image
                    src={img}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <p className="text-xs text-ink-subtle">{product.category.name}</p>
                    <Link
                      href={`/products/${product.id}`}
                      className="mt-0.5 line-clamp-2 text-sm font-bold text-ink transition-colors hover:text-brand-700"
                    >
                      {product.title}
                    </Link>
                    <div className="mt-1.5 flex items-center gap-2">
                      <p className="text-base font-extrabold text-ink">
                        {formatPriceCents(product.priceCents)}
                      </p>
                      {product.stock <= 0 ? (
                        <Badge variant="danger">Sold out</Badge>
                      ) : product.stock <= 3 ? (
                        <Badge variant="warning">{product.stock} left</Badge>
                      ) : null}
                    </div>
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
