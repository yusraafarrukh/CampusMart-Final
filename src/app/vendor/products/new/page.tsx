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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Create new listing
        </h1>
        <p className="text-sm text-slate-600 mt-1">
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
