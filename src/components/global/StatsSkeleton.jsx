const StatsSkeleton = ({ count = 5 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card animate-pulse p-4">
          <div className="h-3.5 w-24 rounded bg-ink-900/[0.07]" />
          <div className="mt-3 h-7 w-16 rounded bg-ink-900/[0.07]" />
          <div className="mt-3 h-3 w-20 rounded bg-ink-900/[0.07]" />
        </div>
      ))}
    </>
  );
};

export default StatsSkeleton;
