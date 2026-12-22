import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Plus } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getVendorProducts } from "@/lib/queries/private";
import { formatPriceCents, getProductStatusLabel } from "@/lib/format";
import { Badge, getProductStatusBadgeVariant } from "@/components/ui/badge";
import { VendorProductRowActions } from "../_components/product-row-actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vendor Products",
};

export default async function VendorProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const { created } = await searchParams;
  const user = await requireRole(["VENDOR", "ADMIN"], "/vendor/products");
  const vendor = user.vendor;

  if (!vendor) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        No vendor storefront found for this account.
      </div>
    );
  }

  const products = await getVendorProducts(vendor.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Listings ({products.length})
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Edit prices, update stock, or click Publish Now to invalidate cached catalogue pages immediately.
          </p>
        </div>
        <Link
          href="/vendor/products/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add product
        </Link>
      </div>

      {created && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          Product created and catalogue cache updated!
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Product</th>
              <th className="px-4 py-3.5 font-semibold">Price</th>
              <th className="px-4 py-3.5 font-semibold">Stock</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-14 rounded-lg overflow-hidden bg-slate-100 shrink-0">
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
                        className="font-semibold text-slate-900 hover:text-indigo-700 line-clamp-1"
                      >
                        {product.title}
                      </Link>
                      <p className="text-xs text-slate-500">{product.category.name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-bold text-slate-900">
                  {formatPriceCents(product.priceCents)}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`font-semibold ${
                      product.stock === 0
                        ? "text-rose-600"
                        : product.stock <= 3
                          ? "text-amber-600"
                          : "text-slate-900"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={getProductStatusBadgeVariant(product.status)}>
                    {getProductStatusLabel(product.status)}
                  </Badge>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/vendor/products/${product.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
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
        </table>
      </div>
    </div>
  );
}
