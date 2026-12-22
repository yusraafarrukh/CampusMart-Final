"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ImagePlus, Trash2, UploadCloud } from "lucide-react";
import type { VendorActionState } from "@/actions/vendor";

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
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
    >
      <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label htmlFor="prod-title" className="block text-sm font-medium text-slate-700 mb-1">
            Product title
          </label>
          <input
            id="prod-title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={120}
            defaultValue={initial?.title}
            placeholder="e.g. Second-Hand Calculus Textbook (9th Edition)"
            className="w-full h-10 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500"
          />
          {state.fieldErrors?.title && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.title[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="prod-category" className="block text-sm font-medium text-slate-700 mb-1">
            Category
          </label>
          <select
            id="prod-category"
            name="categoryId"
            required
            defaultValue={initial?.categoryId ?? categories[0]?.id}
            className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-indigo-500"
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
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="prod-price" className="block text-sm font-medium text-slate-700 mb-1">
              Price ($)
            </label>
            <input
              id="prod-price"
              name="price"
              type="text"
              inputMode="decimal"
              required
              defaultValue={initial?.price}
              placeholder="24.99"
              className="w-full h-10 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500"
            />
            {state.fieldErrors?.price && (
              <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.price[0]}</p>
            )}
          </div>
          <div>
            <label htmlFor="prod-stock" className="block text-sm font-medium text-slate-700 mb-1">
              Stock qty
            </label>
            <input
              id="prod-stock"
              name="stock"
              type="number"
              min={0}
              max={100000}
              required
              defaultValue={initial?.stock ?? 1}
              className="w-full h-10 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="prod-desc" className="block text-sm font-medium text-slate-700 mb-1">
            Description &amp; campus pickup details
          </label>
          <textarea
            id="prod-desc"
            name="description"
            rows={4}
            required
            minLength={10}
            maxLength={2500}
            defaultValue={initial?.description}
            placeholder="Describe condition, edition, included accessories, and where buyers can pick it up."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500"
          />
          {state.fieldErrors?.description && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.description[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="prod-status" className="block text-sm font-medium text-slate-700 mb-1">
            Listing status
          </label>
          <select
            id="prod-status"
            name="status"
            defaultValue={initial?.status === "DRAFT" ? "DRAFT" : "PUBLISHED"}
            className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-indigo-500"
          >
            <option value="PUBLISHED">Published (visible in catalogue)</option>
            <option value="DRAFT">Draft (hidden)</option>
          </select>
        </div>

        <label className="flex items-center gap-2.5 self-end pb-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={initial?.isFeatured ?? false}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Highlight as featured listing
        </label>
      </div>

      {/* Image Upload Manager (M3.6 — up to 5 images) */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <ImagePlus className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Product images ({images.length}/5)
            </p>
            <p className="text-xs text-slate-500">
              JPEG, PNG, or WebP up to 2 MB each. Validated server-side (MIME + magic bytes).
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
            <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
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
          <p role="alert" className="text-xs font-medium text-rose-600">
            {uploadError}
          </p>
        )}

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group"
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
                  className="absolute top-1.5 right-1.5 h-7 w-7 rounded-lg bg-slate-900/75 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      {state.ok && state.message && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <Link
          href="/vendor/products"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending || uploading}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 shadow-sm cursor-pointer"
        >
          {isPending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
