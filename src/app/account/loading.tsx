import { StatRowSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function AccountLoading() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading your account area"
    >
      <div className="space-y-2">
        <div className="cm-skeleton h-8 w-56 rounded-control" />
        <div className="cm-skeleton h-4 w-80 rounded" />
      </div>
      <StatRowSkeleton count={4} />
      <TableSkeleton rows={4} />
    </div>
  );
}
