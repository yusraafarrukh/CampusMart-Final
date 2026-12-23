import { randomUUID } from "node:crypto";
import { Alert } from "@/components/ui/alert";
import { isListingAttempt, listingVisibility } from "@/lib/listing-visibility";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getAllCategories } from "@/lib/queries/marketplace";
import { createProductAction } from "@/actions/vendor";
import { ProductEditorForm } from "../../_components/product-editor-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add New Product",
};

export default async function NewVendorProductPage({
  searchParams,
}: { searchParams: Promise<{ attempt?: string }> }) {
  const user = await requireRole(["VENDOR", "ADMIN"], "/vendor/products/new");
  if (!user.vendor) {
    return <Alert variant="warning" title="No storefront linked">A linked storefront is required to create listings.</Alert>;
  }
  const { attempt } = await searchParams;
  const categories = await getAllCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Create new listing
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add up to five images or leave them blank to use a category image.
        </p>
      </div>

      <Alert variant={user.vendor.status === "APPROVED" ? "info" : "warning"} title="Listing visibility">
        {listingVisibility(user.vendor.status, "PUBLISHED")} Drafts remain hidden.
      </Alert>
      <ProductEditorForm
        attempt={typeof attempt === "string" && isListingAttempt(attempt) ? attempt : randomUUID()}
        categories={categories}
        action={createProductAction}
        submitLabel="Save listing"
      />
    </div>
  );
}
