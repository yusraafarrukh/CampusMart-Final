import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/format";
import { HELP_ARTICLES } from "@/data/help-articles";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${baseUrl}/products`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/vendors`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/help`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...HELP_ARTICLES.map((article) => ({
      url: `${baseUrl}/help/${article.slug.join("/")}`,
      lastModified: new Date(article.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  try {
    const [categories, vendors, products] = await Promise.all([
      prisma.category.findMany({ select: { path: true, createdAt: true } }),
      prisma.vendor.findMany({
        where: { status: "APPROVED" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.product.findMany({
        where: { status: "PUBLISHED", vendor: { status: "APPROVED" } },
        orderBy: { updatedAt: "desc" },
        take: 500,
        select: { id: true, updatedAt: true },
      }),
    ]);

    return [
      ...staticEntries,
      ...categories.map((c) => ({
        url: `${baseUrl}/categories/${c.path}`,
        lastModified: c.createdAt,
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...vendors.map((v) => ({
        url: `${baseUrl}/vendors/${v.slug}`,
        lastModified: v.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.75,
      })),
      ...products.map((p) => ({
        url: `${baseUrl}/products/${p.id}`,
        lastModified: p.updatedAt,
        changeFrequency: "hourly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticEntries;
  }
}
