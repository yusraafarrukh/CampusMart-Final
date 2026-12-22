import { z } from "zod";
import { parsePriceToCents } from "./format";

/**
 * Server-side allowlist for product image URLs.
 * Accepted sources only:
 *  - local static placeholders (/images/...)
 *  - local development disk uploads (/api/uploads/...)
 *  - seeded remote catalogue imagery (images.unsplash.com)
 *  - production Vercel Blob assets (*.public.blob.vercel-storage.com)
 * Anything else (arbitrary http URLs, data:, javascript:) is rejected so stored
 * image references can never point at unvetted hosts.
 */
export function isAllowedProductImageUrl(url: string): boolean {
  if (url.startsWith("/images/") || url.startsWith("/api/uploads/")) return true;
  if (!url.startsWith("https://")) return false;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "images.unsplash.com") return true;
    return parsed.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}


export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
  next: z.string().optional(),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120, "Email is too long.")
    .toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password is too long.")
    .regex(/[A-Za-z]/, "Password must include at least one letter.")
    .regex(/\d/, "Password must include at least one number."),
  accountType: z.enum(["BUYER", "VENDOR"]).default("BUYER"),
  storeName: z.string().trim().max(80).optional(),
  storeDescription: z.string().trim().max(500).optional(),
  next: z.string().optional(),
});

export const productFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2500, "Description must be 2500 characters or fewer."),
  categoryId: z.string().min(1, "Please select a category."),
  price: z
    .string()
    .trim()
    .refine((val) => {
      const cents = parsePriceToCents(val);
      return cents !== null && cents > 0;
    }, "Enter a valid positive price (e.g. 19.99)."),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(100000, "Stock value is too large."),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
  isFeatured: z.boolean().optional().default(false),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .min(1)
          .refine(isAllowedProductImageUrl, "Image URL must be an approved local or blob asset."),
        alt: z.string().max(160).optional().default(""),
        position: z.number().int().min(0).max(4),
      }),
    )
    .max(5, "Maximum 5 images per product.")
    .optional(),
});

export const vendorProfileSchema = z.object({
  name: z.string().trim().min(2, "Store name must be at least 2 characters.").max(80),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(1000, "Description must be 1000 characters or fewer."),
});

export const reviewSchema = z.object({
  productId: z.string().min(1, "Product ID is required."),
  rating: z.coerce
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  body: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters.")
    .max(1500, "Review must be 1500 characters or fewer."),
});

export const reserveProductSchema = z.object({
  productId: z.string().min(1, "Product ID is required."),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(10, "Maximum 10 units per reservation."),
  notes: z.string().trim().max(300).optional(),
});

export const orderStatusUpdateSchema = z.object({
  orderId: z.string().min(1, "Order ID is required."),
  status: z.enum(["RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"]),
});

export const vendorModerationSchema = z.object({
  vendorId: z.string().min(1, "Vendor ID is required."),
  status: z.enum(["PENDING", "APPROVED", "SUSPENDED"]),
});

export const revalidateRequestSchema = z.object({
  tag: z.string().trim().min(1).max(120).optional(),
  tags: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  path: z
    .string()
    .trim()
    .refine((p) => p.startsWith("/"), "Path must start with /")
    .optional(),
});

export const catalogueSearchParamsSchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  inStock: z.enum(["1", "true", "0", "false"]).optional(),
  sort: z
    .enum(["newest", "price_asc", "price_desc", "title_asc", "popular"])
    .optional()
    .default("newest"),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  cursor: z.string().trim().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductFormInput = z.infer<typeof productFormSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ReserveProductInput = z.infer<typeof reserveProductSchema>;
