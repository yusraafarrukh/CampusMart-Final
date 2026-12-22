import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getAllCategories } from "@/lib/queries/marketplace";
import { createProductAction } from "@/actions/vendor";
import { ProductEditorForm } from "../../_components/product-editor-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add New Product",
};

export default async function NewVendorProductPage() {
  await requireRole(["VENDOR", "ADMIN"], "/vendor/products/new");
  const categories = await getAllCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Create new listing
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Publish a product to your storefront with up to 5 validated images.
        </p>
      </div>

      <ProductEditorForm
        categories={categories}
        action={createProductAction}
        submitLabel="Create & publish listing"
      />
    </div>
  );
}
