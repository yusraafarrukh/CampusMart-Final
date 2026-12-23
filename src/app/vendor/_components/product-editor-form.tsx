"use client";

import { startTransition, useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import type { VendorActionState } from "@/actions/vendor";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { uploadSelection } from "@/lib/product-upload";

interface CategoryOption {
  id: string;
  name: string;
  path: string;
}

interface ProductImageDraft {
  url: string;
  alt: string;
  position: number;
}

interface ProductFormProps {
  categories: CategoryOption[];
  action: (prev: VendorActionState, formData: FormData) => Promise<VendorActionState>;
  submitLabel: string;
  attempt?: string;
  initial?: {
    title: string;
    description: string;
    categoryId: string;
    price: string;
    stock: number;
    status: "DRAFT" | "PUBLISHED" | "REMOVED";
    isFeatured: boolean;
    images: ProductImageDraft[];
  };
}

const initialState: VendorActionState = {};

export function ProductEditorForm({
  categories,
  action,
  submitLabel,
  attempt,
  initial,
}: ProductFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [attemptId] = useState(attempt);
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    categoryId: initial?.categoryId ?? categories[0]?.id ?? "",
    stock: String(initial?.stock ?? 1),
    price: initial?.price ?? "",
    status: initial?.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
    isFeatured: initial?.isFeatured ?? false,
  });

  function field(name: Exclude<keyof typeof values, "isFeatured">) {
    return {
      value: values[name],
      error: state.fieldErrors?.[name]?.[0],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const value = event.currentTarget.value;
        setValues(prev => ({ ...prev, [name]: value }));
      },
    };
  }

  const [images, setImages] = useState<ProductImageDraft[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    setUploading(true);
    try {
      const { uploaded, error } = await uploadSelection(e.currentTarget, images.length);
      if (uploaded.length) setImages((prev) => [...prev, ...uploaded]);
      setUploadError(error);
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImages((prev) =>
      prev.filter((_, i) => i !== index).map((img, i) => ({ ...img, position: i })),
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={event => {
        // Dispatch manually to avoid React resetting selects and checkboxes on a rejected save.
        event.preventDefault();
        if (isPending || uploading) return;
        if (attemptId) {
          // Keep the same submission identity on reload after a lost response.
          const url = new URL(window.location.href);
          url.searchParams.set("attempt", attemptId);
          window.history.replaceState(null, "", url);
        }
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="space-y-6 rounded-panel border border-subtle bg-surface p-6 shadow-card sm:p-8"
    >
      {attemptId && <input type="hidden" name="attempt" value={attemptId} />}
      <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          id="prod-title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          {...field("title")}
          placeholder="e.g. Second-Hand Calculus Textbook (9th Edition)"
          label="Product title"
          wrapClassName="md:col-span-2"
        />

        <Select
          id="prod-category"
          name="categoryId"
          required
          {...field("categoryId")}
          label="Category"
        >
          {categories.map((cat) => {
            const depth = cat.path.split("/").length - 1;
            return (
              <option key={cat.id} value={cat.id}>
                {"— ".repeat(depth)}
                {cat.name}
              </option>
            );
          })}
        </Select>

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="prod-price"
            name="price"
            type="text"
            inputMode="decimal"
            required
            {...field("price")}
            placeholder="24.99"
            label="Price ($)"
          />
          <Input
            id="prod-stock"
            name="stock"
            type="number"
            min={0}
            max={100000}
            required
            {...field("stock")}
            label="Stock qty"
          />
        </div>

        <Textarea
          id="prod-desc"
          name="description"
          rows={4}
          required
          minLength={10}
          maxLength={2500}
          {...field("description")}
          placeholder="Describe condition, edition, included accessories, and where buyers can pick it up."
          label="Description & campus pickup details"
          wrapClassName="md:col-span-2"
        />

        <Select
          id="prod-status"
          name="status"
          {...field("status")}
          label="Listing status"
        >
          <option value="PUBLISHED">Published (requires an approved storefront)</option>
          <option value="DRAFT">Draft (hidden)</option>
        </Select>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end pb-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            name="isFeatured"
            checked={values.isFeatured}
            onChange={event => {
              const isFeatured = event.currentTarget.checked;
              setValues(prev => ({ ...prev, isFeatured }));
            }}
            className="h-4 w-4 rounded border-subtle-strong text-brand-600"
          />
          Highlight as featured listing
        </label>
      </div>

      {/* Image Upload Manager (M3.6 — up to 5 images) */}
      <div className="space-y-3 border-t border-subtle pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <ImagePlus className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Product images ({images.length}/5)
            </p>
            <p className="text-xs text-ink-subtle">
              JPEG, PNG, or WebP up to 2 MB each. Validated server-side (MIME + magic bytes).
            </p>
          </div>

          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-control border border-subtle-strong bg-surface-muted px-3 text-xs font-semibold text-ink-muted shadow-card transition-colors hover:bg-surface hover:text-ink">
            <UploadCloud className="h-4 w-4" aria-hidden="true" />
            {uploading ? "Uploading..." : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={isPending || uploading || images.length >= 5}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {(uploadError || state.fieldErrors?.images?.[0]) && (
          <Alert variant="danger" title="Upload failed">
            {uploadError || state.fieldErrors?.images?.[0]}
          </Alert>
        )}

        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="group relative aspect-square overflow-hidden rounded-control border border-subtle bg-surface-muted"
              >
                <Image
                  src={img.url}
                  alt={img.alt || `Product image ${idx + 1}`}
                  fill
                  sizes="140px"
                  className="object-cover"
                />
                <button
                  type="button"
                  disabled={uploading || isPending}
                  onClick={() => removeImage(idx)}
                  aria-label="Remove image"
                  className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-control bg-ink/75 text-white transition-colors hover:bg-danger-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {state.error && (
        <Alert variant="danger" title="Could not save listing">
          {state.error}
          {attemptId && <Link href="/vendor/products" target="_blank" className="ml-2 underline">Check My Listings</Link>}
        </Alert>
      )}

      {state.ok && state.message && (
        <Alert variant="success" title="Saved">
          {state.message}
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-4">
        <Link
          href="/vendor/products"
          className="inline-flex h-11 items-center rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink"
        >
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={isPending || uploading}>
          {isPending ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
