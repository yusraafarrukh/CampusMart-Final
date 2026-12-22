import { ProductGridSkeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="cm-skeleton h-8 w-56 rounded-control" />
        <div className="cm-skeleton h-4 w-80 rounded" />
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
