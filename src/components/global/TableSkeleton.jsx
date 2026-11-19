/** Placeholder rows for a table body (renders <tr>s: use inside <tbody>). */
const TableSkeleton = ({ rows = 5, columns = 6 }) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="animate-pulse border-b border-ink-900/[0.07] last:border-none">
          {Array.from({ length: columns }).map((__, c) => (
            <td key={c} className="px-4 py-3.5">
              {c === 0 ? (
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 shrink-0 rounded-full bg-ink-900/[0.07]" />
                  <div className="h-3.5 w-24 rounded bg-ink-900/[0.07]" />
                </div>
              ) : (
                <div className="h-3.5 rounded bg-ink-900/[0.07]" style={{ width: 48 + ((c * 29) % 56) }} />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};

/** Placeholder rows for a plain list (renders <div>s: use outside tables). */
export const ListSkeleton = ({ rows = 5 }) => (
  <div role="status" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex animate-pulse items-center gap-3 border-b border-ink-900/[0.07] px-5 py-3.5 last:border-none">
        <div className="h-9 w-9 shrink-0 rounded-full bg-ink-900/[0.07]" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-1/3 rounded bg-ink-900/[0.07]" />
          <div className="h-3 w-1/5 rounded bg-ink-900/[0.07]" />
        </div>
        <div className="h-6 w-16 rounded-md bg-ink-900/[0.07]" />
      </div>
    ))}
  </div>
);

export default TableSkeleton;
