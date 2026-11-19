import Segmented from "../../ui/Segmented";

const filters = ["7d", "1m", "3m", "6m", "1y"];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export default function Header({ user, setStatsFilter, statsFilter }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-ink">
          {greeting()}
          {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Here is how Prospect Intel is doing.</p>
      </div>

      <Segmented
        label="Time range"
        value={statsFilter}
        onChange={setStatsFilter}
        options={filters.map((f) => ({ value: f, label: f }))}
        className="max-w-full overflow-x-auto"
      />
    </div>
  );
}
