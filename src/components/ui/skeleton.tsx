import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("cm-skeleton rounded-control", className)} />;
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-card border border-subtle bg-surface"
        >
          <div className="aspect-[4/3] w-full cm-skeleton" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-24 rounded cm-skeleton" />
            <div className="h-4 w-full rounded cm-skeleton" />
            <div className="h-4 w-2/3 rounded cm-skeleton" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-5 w-16 rounded cm-skeleton" />
              <div className="h-5 w-20 rounded-full cm-skeleton" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Loading statistics"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-card border border-subtle bg-surface p-5 shadow-card"
        >
          <div className="h-5 w-5 rounded cm-skeleton" />
          <div className="h-7 w-20 rounded cm-skeleton" />
          <div className="h-3 w-28 rounded cm-skeleton" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      className="space-y-2.5 rounded-card border border-subtle bg-surface p-5 shadow-card"
      aria-busy="true"
      aria-label="Loading table data"
    >
      <div className="h-9 w-full rounded-control cm-skeleton" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-12 w-full rounded-control cm-skeleton" />
      ))}
    </div>
  );
}
