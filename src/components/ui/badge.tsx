import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "muted";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-brand-50 text-brand-700 border-brand-200",
  success: "bg-success-50 text-success-800 border-success-200",
  warning: "bg-warning-50 text-warning-800 border-warning-200",
  danger: "bg-danger-50 text-danger-700 border-danger-200",
  info: "bg-info-50 text-info-800 border-info-200",
  muted: "bg-surface-muted text-ink-muted border-subtle",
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
