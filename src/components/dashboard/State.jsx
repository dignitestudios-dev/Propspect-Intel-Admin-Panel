import { Users, UserCheck, UserX, Trophy, Archive } from "lucide-react";
import StatsSkeleton from "../global/StatsSkeleton";

const RANGE = { "7d": "7 days", "1m": "month", "3m": "3 months", "6m": "6 months", "1y": "year" };

export default function State({ adminState, loading, statsFilter }) {
  const metrics = [
    { title: "Registered users", value: adminState?.registeredUsers, icon: Users },
    { title: "Active users", value: adminState?.activeUsers, icon: UserCheck },
    { title: "Inactive users", value: adminState?.inactiveUsers, icon: UserX },
    { title: "Athletes added", value: adminState?.athletesAdded, icon: Trophy },
    { title: "Archived athletes", value: adminState?.archivedAthletes, icon: Archive },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {loading ? (
        <StatsSkeleton />
      ) : (
        metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.title} className="card p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] text-ink-500">{metric.title}</p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-signal/10 text-signal-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{metric.value ?? 0}</p>
              <p className="mt-1 text-xs text-ink-400">
                Last {RANGE[statsFilter] || statsFilter}
              </p>
            </div>
          );
        })
      )}
    </div>
  );
}
