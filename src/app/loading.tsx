export default function RootLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8" aria-busy="true" aria-label="Loading page">
      <div className="h-10 w-64 rounded-lg cm-skeleton" />
      <div className="h-48 w-full rounded-2xl cm-skeleton" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="aspect-[4/3] w-full rounded-xl cm-skeleton" />
            <div className="h-4 w-3/4 rounded cm-skeleton" />
            <div className="h-4 w-1/2 rounded cm-skeleton" />
            <div className="h-6 w-24 rounded cm-skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}
