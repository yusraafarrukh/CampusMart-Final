import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
}

/**
 * Accessible breadcrumb trail. The final (current) item is rendered as plain
 * text with aria-current, all ancestors are links.
 */
export function Breadcrumbs({
  items,
  label = "Breadcrumb",
}: {
  items: BreadcrumbItem[];
  label?: string;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1.5 text-xs text-ink-subtle">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${idx}-${String(item.label)}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && (
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            {isLast || !item.href ? (
              <span
                aria-current={isLast ? "page" : undefined}
                className="max-w-[240px] truncate font-semibold text-ink sm:max-w-[320px]"
              >
                {item.label}
              </span>
            ) : (
              <Link href={item.href} className="hover:text-brand-600">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
