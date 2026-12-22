import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "muted";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-indigo-50 text-indigo-700 border-indigo-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
  muted: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        BADGE_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function getOrderStatusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "CONFIRMED":
      return "info";
    case "RESERVED":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "muted";
  }
}

export function getVendorStatusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case "APPROVED":
      return "success";
    case "PENDING":
      return "warning";
    case "SUSPENDED":
      return "danger";
    default:
      return "muted";
  }
}

export function getProductStatusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case "PUBLISHED":
      return "success";
    case "DRAFT":
      return "warning";
    case "REMOVED":
      return "danger";
    default:
      return "muted";
  }
}
