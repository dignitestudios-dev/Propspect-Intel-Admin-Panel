const List = ({ title, items, empty }) => {
  const clean = items?.filter((item) => item?.trim()) || [];
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-signal-700">{title}</h3>

      {clean.length > 0 ? (
        <ul className="space-y-3">
          {clean.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-ink-700">
              <span className="w-5 shrink-0 text-center font-semibold tabular-nums text-ink">{i + 1}</span>
              <span className="break-words">{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-sm text-ink-500">{empty}</p>
      )}
    </div>
  );
};

const Overview = ({ athlete }) => {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <List title="Strengths" items={athlete?.strengths} empty="No strengths data found" />
      <List title="Weaknesses" items={athlete?.weaknesses} empty="No weaknesses data found" />
    </div>
  );
};

export default Overview;
