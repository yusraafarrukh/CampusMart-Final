import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonLinkClass } from "./button";

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-panel border border-dashed border-subtle-strong bg-surface px-6 py-14 text-center shadow-card",
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-control bg-surface-muted text-ink-subtle">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className={buttonLinkClass("primary", "md") + " mt-5"}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
