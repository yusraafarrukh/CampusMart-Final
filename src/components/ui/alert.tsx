import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type AlertVariant = "success" | "warning" | "danger" | "info";

const ALERT_CLASSES: Record<AlertVariant, string> = {
  success: "border-success-200 bg-success-50 text-success-800",
  warning: "border-warning-200 bg-warning-50 text-warning-800",
  danger: "border-danger-200 bg-danger-50 text-danger-700",
  info: "border-info-200 bg-info-50 text-info-800",
};

const ALERT_ICONS: Record<AlertVariant, React.ReactNode> = {
  success: <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  warning: <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  danger: <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  info: <Info className="h-4 w-4 shrink-0" aria-hidden="true" />,
};

export function Alert({
  variant = "info",
  title,
  children,
  role,
  className,
}: {
  variant?: AlertVariant;
  title?: React.ReactNode;
  children: React.ReactNode;
  role?: "alert" | "status";
  className?: string;
}) {
  return (
    <div
      role={role ?? (variant === "danger" ? "alert" : "status")}
      className={cn(
        "flex items-start gap-2.5 rounded-control border px-4 py-3 text-sm",
        ALERT_CLASSES[variant],
        className,
      )}
    >
      <span className="mt-0.5 shrink-0">{ALERT_ICONS[variant]}</span>
      <div className="min-w-0 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
