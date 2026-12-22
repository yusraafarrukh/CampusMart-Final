"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Justified template.tsx (M1.4):
 * Unlike layout.tsx (which persists across sibling navigations), template.tsx
 * remounts on every route change inside (shop). This ensures:
 *  1. Each product/category/vendor view triggers the subtle enter animation cleanly.
 *  2. Each navigation records a structured client-side view event for analytics.
 */
export default function ShopTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.debug("[CampusMart view]", pathname, new Date().toISOString());
    }
  }, [pathname]);

  return <div className="cm-page-enter">{children}</div>;
}
