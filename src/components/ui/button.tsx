import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-card",
  secondary: "bg-ink text-white hover:bg-ink/90 shadow-card",
  accent: "bg-accent-600 text-white hover:bg-accent-700 shadow-card",
  outline: "border border-subtle-strong bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink",
  ghost: "text-ink-muted hover:bg-surface-muted hover:text-ink",
  danger: "bg-danger-600 text-white hover:bg-danger-700 shadow-card",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  // sm is reserved for dense table rows; md/lg guarantee the 44px touch target.
  sm: "h-9 px-3 text-xs rounded-control gap-1.5",
  md: "h-11 px-4 text-sm rounded-control gap-2",
  lg: "h-12 px-5 text-sm rounded-control gap-2",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/** Shared class recipe for link elements that must look like kit buttons. */
export const buttonLinkClass = (variant: ButtonVariant = "primary", size: ButtonSize = "md") =>
  cn(
    "inline-flex items-center justify-center font-medium transition-colors cursor-pointer",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
  );
