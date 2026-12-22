import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/format";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/categories/", "/vendors", "/help"],
        disallow: ["/account/", "/vendor/", "/admin/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
