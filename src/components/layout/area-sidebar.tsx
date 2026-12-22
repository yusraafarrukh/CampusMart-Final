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
    <nav aria-label="Area navigation" className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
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
              "px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap",
              active
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
