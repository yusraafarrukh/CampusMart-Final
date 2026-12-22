import { StatRowSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function VendorLoading() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading your vendor portal"
    >
      <div className="space-y-2">
        <div className="cm-skeleton h-8 w-64 rounded-control" />
        <div className="cm-skeleton h-4 w-96 rounded" />
      </div>
      <StatRowSkeleton count={4} />
      <TableSkeleton rows={6} />
    </div>
  );
}
