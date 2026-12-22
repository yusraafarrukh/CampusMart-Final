import { ProductGridSkeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-lg cm-skeleton" />
        <div className="h-4 w-80 rounded cm-skeleton" />
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
