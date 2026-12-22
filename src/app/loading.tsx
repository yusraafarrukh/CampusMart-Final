export default function RootLoading() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="cm-skeleton h-10 w-64 rounded-control" />
      <div className="cm-skeleton h-48 w-full rounded-card" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-card border border-subtle bg-surface p-4 shadow-card"
          >
            <div className="cm-skeleton aspect-[4/3] w-full rounded-control" />
            <div className="cm-skeleton h-4 w-3/4 rounded" />
            <div className="cm-skeleton h-4 w-1/2 rounded" />
            <div className="cm-skeleton h-6 w-24 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
