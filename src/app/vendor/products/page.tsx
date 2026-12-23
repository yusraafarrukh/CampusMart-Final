import { listingVisibility } from "@/lib/listing-visibility";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Plus } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getVendorProducts } from "@/lib/queries/private";
import { formatPriceCents, getProductStatusLabel } from "@/lib/format";
import { Badge, getProductStatusBadgeVariant } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import {
  Table,
  tableHeadClass,
  tableHeaderCellClass,
  tableRowClass,
  tableCellClass,
} from "@/components/ui/table";
import { VendorProductRowActions } from "../_components/product-row-actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vendor Products",
};

export default async function VendorProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; listing?: string; refresh?: string; recovered?: string }>;
}) {
  const { created, listing, refresh, recovered } = await searchParams;
  const user = await requireRole(["VENDOR", "ADMIN"], "/vendor/products");
  const vendor = user.vendor;

  if (!vendor) {
    return (
      <Alert variant="warning" title="No storefront linked">
        No vendor storefront found for this account.
      </Alert>
    );
  }

  const products = await getVendorProducts(vendor.id);
  const saved = created === "1" && products.find(product => product.id === listing);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            My Listings ({products.length})
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {listingVisibility(vendor.status, "PUBLISHED")} Drafts remain hidden.
          </p>
        </div>
        <Link
          href="/vendor/products/new"
          className="inline-flex h-11 items-center gap-1.5 rounded-control bg-brand-600 px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add product
        </Link>
      </div>

      {saved && (
        <Alert variant="success" title={recovered === "1" ? "Listing already saved" : "Listing created"}>
          {saved.title}. {listingVisibility(vendor.status, saved.status)}
          {recovered === "1" && " Review the saved details. Later changes were not applied."}
          {refresh === "delayed" && " Catalogue refresh is delayed. You do not need to resubmit."}
        </Alert>
      )}

      <Table caption="Your product listings with price, stock, status, and management actions" minWidth="48rem">
        <thead className={tableHeadClass}>
          <tr>
            <th className={tableHeaderCellClass}>Product</th>
            <th className={tableHeaderCellClass}>Price</th>
            <th className={tableHeaderCellClass}>Stock</th>
            <th className={tableHeaderCellClass}>Status</th>
            <th className={`${tableHeaderCellClass} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className={tableRowClass}>
              <td className={tableCellClass}>
                <div className="flex items-center gap-3">
                  <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-control bg-surface-muted">
                    <Image
                      src={product.images[0]?.url ?? "/images/cat-books.svg"}
                      alt={product.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/products/${product.id}`}
                      className="line-clamp-1 font-semibold text-ink transition-colors hover:text-brand-700"
                    >
                      {product.title}
                    </Link>
                    <p className="text-xs text-ink-subtle">{product.category.name}</p>
                  </div>
                </div>
              </td>
              <td className={`${tableCellClass} font-bold text-ink`}>
                {formatPriceCents(product.priceCents)}
              </td>
              <td className={tableCellClass}>
                <span
                  className={`font-semibold ${
                    product.stock === 0
                      ? "text-danger-700"
                      : product.stock <= 3
                        ? "text-warning-700"
                        : "text-ink"
                  }`}
                >
                  {product.stock}
                </span>
              </td>
              <td className={tableCellClass}>
                <Badge variant={getProductStatusBadgeVariant(product.status)}>
                  {getProductStatusLabel(product.status)}
                </Badge>
              </td>
              <td className={tableCellClass}>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Link
                    href={`/vendor/products/${product.id}/edit`}
                    className="inline-flex h-11 items-center gap-1 rounded-control border border-subtle-strong bg-surface px-3 text-xs font-semibold text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Link>
                  <VendorProductRowActions
                    productId={product.id}
                    status={product.status}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
