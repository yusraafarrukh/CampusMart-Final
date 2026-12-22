"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import type { VendorActionState } from "@/actions/vendor";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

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
  initial,
}: ProductFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [images, setImages] = useState<ProductImageDraft[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    if (images.length + files.length > 5) {
      setUploadError("You can upload a maximum of 5 images per product.");
      return;
    }

    setUploadError(null);
    setUploading(true);
    try {
      const uploaded: ProductImageDraft[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = (await res.json()) as { ok: boolean; url?: string; error?: string };
        if (!res.ok || !json.ok || !json.url) {
          throw new Error(json.error || "Upload failed.");
        }
        uploaded.push({
          url: json.url,
          alt: file.name.replace(/\.[^.]+$/, ""),
          position: images.length + uploaded.length,
        });
      }
      setImages((prev) => [...prev, ...uploaded].slice(0, 5));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      setUploading(false);
      e.target.value = "";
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
      className="space-y-6 rounded-panel border border-subtle bg-surface p-6 shadow-card sm:p-8"
    >
      <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          id="prod-title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          defaultValue={initial?.title}
          placeholder="e.g. Second-Hand Calculus Textbook (9th Edition)"
          label="Product title"
          wrapClassName="md:col-span-2"
          error={state.fieldErrors?.title?.[0]}
        />

        <Select
          id="prod-category"
          name="categoryId"
          required
          defaultValue={initial?.categoryId ?? categories[0]?.id}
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
            defaultValue={initial?.price}
            placeholder="24.99"
            label="Price ($)"
            error={state.fieldErrors?.price?.[0]}
          />
          <Input
            id="prod-stock"
            name="stock"
            type="number"
            min={0}
            max={100000}
            required
            defaultValue={initial?.stock ?? 1}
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
          defaultValue={initial?.description}
          placeholder="Describe condition, edition, included accessories, and where buyers can pick it up."
          label="Description & campus pickup details"
          wrapClassName="md:col-span-2"
          error={state.fieldErrors?.description?.[0]}
        />

        <Select
          id="prod-status"
          name="status"
          defaultValue={initial?.status === "DRAFT" ? "DRAFT" : "PUBLISHED"}
          label="Listing status"
        >
          <option value="PUBLISHED">Published (visible in catalogue)</option>
          <option value="DRAFT">Draft (hidden)</option>
        </Select>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end pb-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={initial?.isFeatured ?? false}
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
              disabled={uploading || images.length >= 5}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {uploadError && (
          <Alert variant="danger" title="Upload failed">
            {uploadError}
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
