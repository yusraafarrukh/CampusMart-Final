import * as React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  icon,
  label,
  value,
  hint,
  className,
}: {
  icon?: React.ReactNode;
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-subtle bg-surface p-5 shadow-card",
        className,
      )}
    >
      {icon && <div className="mb-3 inline-flex text-accent-600">{icon}</div>}
      <p className="text-2xl font-extrabold text-ink">{value}</p>
      <p className="mt-0.5 text-xs text-ink-subtle">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-ink-subtle">{hint}</p>}
    </div>
  );
}
