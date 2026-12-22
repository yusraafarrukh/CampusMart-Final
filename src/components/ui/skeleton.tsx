export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
        >
          <div className="aspect-[4/3] w-full cm-skeleton" />
          <div className="p-4 space-y-2.5">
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
