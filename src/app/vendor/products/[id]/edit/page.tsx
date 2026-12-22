import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getAllCategories } from "@/lib/queries/marketplace";
import { getVendorProductById } from "@/lib/queries/private";
import { updateProductAction } from "@/actions/vendor";
import { ProductEditorForm } from "../../../_components/product-editor-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Product",
};

export default async function EditVendorProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole(["VENDOR", "ADMIN"], `/vendor/products/${id}/edit`);
  if (!user.vendor) notFound();

  const [product, categories] = await Promise.all([
    getVendorProductById(user.vendor.id, id),
    getAllCategories(),
  ]);

  // Strict ownership check: returns 404 if another vendor guesses the product ID
  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Edit listing</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Saving triggers immediate on-demand cache invalidation across the catalogue and product
          page.
        </p>
      </div>

      <ProductEditorForm
        categories={categories}
        action={boundUpdateAction}
        submitLabel="Save & revalidate now"
        initial={{
          title: product.title,
          description: product.description,
          categoryId: product.categoryId,
          price: (product.priceCents / 100).toFixed(2),
          stock: product.stock,
          status: product.status,
          isFeatured: product.isFeatured,
          images: product.images.map((img) => ({
            url: img.url,
            alt: img.alt,
            position: img.position,
          })),
        }}
      />
    </div>
  );
}
