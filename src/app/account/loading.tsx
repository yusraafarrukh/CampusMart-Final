export default function AccountLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading your account area">
      <div className="h-8 w-56 rounded-lg cm-skeleton" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl cm-skeleton" />
        ))}
      </div>
      <div className="h-40 rounded-2xl cm-skeleton" />
    </div>
  );
}
