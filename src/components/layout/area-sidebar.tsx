"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface SidebarLinkItem {
  href: string;
  label: string;
  exact?: boolean;
}

export function AreaSidebarLinks({ items }: { items: SidebarLinkItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Area navigation"
      className="flex flex-row gap-1 overflow-x-auto pb-1 lg:flex-col lg:pb-0"
    >
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[44px] items-center rounded-control px-4 text-sm font-medium transition-colors whitespace-nowrap",
              active
                ? "bg-brand-600 text-white shadow-card"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
