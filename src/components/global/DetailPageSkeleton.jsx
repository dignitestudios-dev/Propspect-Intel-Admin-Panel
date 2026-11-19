const DetailPageSkeleton = () => {
  return (
    <div className="animate-pulse space-y-5" role="status" aria-label="Loading athlete">
      <div className="h-4 w-16 rounded bg-ink-100" />

      <div className="flex items-center gap-4">
        <div className="h-[72px] w-[72px] rounded-full bg-ink-100" />
        <div className="space-y-2">
          <div className="h-5 w-48 rounded bg-ink-100" />
          <div className="h-3 w-24 rounded bg-ink-100" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card h-[86px]" />
        ))}
      </div>

      <div className="card h-28" />

      <div className="h-9 w-64 rounded-lg bg-ink-100" />

      <div className="card h-56" />
    </div>
  );
};

export default DetailPageSkeleton;
