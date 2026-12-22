import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Responsive table shell: cards the table, keeps headers readable, and scrolls
 * horizontally only inside the table container so the page never overflows at
 * 360px. Cell/row class recipes are exported so pages stay consistent.
 */
export function Table({
  children,
  caption,
  minWidth = "48rem",
  className,
}: {
  children: React.ReactNode;
  caption?: React.ReactNode;
  minWidth?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-card border border-subtle bg-surface shadow-card",
        className,
      )}
      tabIndex={0}
      aria-label={caption ? undefined : "Data table"}
    >
      <table
        className="w-full text-left text-sm"
        style={{ minWidth }}
      >
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export const tableHeadClass =
  "bg-surface-muted border-b border-subtle text-xs uppercase tracking-wider text-ink-subtle";

export const tableHeaderCellClass = "px-4 py-3 font-semibold sm:px-5";

export const tableRowClass = "border-b border-subtle last:border-b-0 hover:bg-surface-muted/70";

export const tableCellClass = "px-4 py-3.5 align-middle sm:px-5";
