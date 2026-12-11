import { RefreshCw, Search, MapPin } from "lucide-react";
import Section, { PageHeader } from "../../ui/Section";
import Avatar from "../../ui/Avatar";
import Button from "../../ui/Button";
import EmptyState from "../../ui/EmptyState";
import { TABLE, THEAD, TH, TR, TD } from "../../ui/table";
import { getLoggedUser, getTopLocation } from "../../lib/query/queryFn";
import { useQuery } from "@tanstack/react-query";
import StatsSkeleton from "../../components/global/StatsSkeleton";
import TableSkeleton from "../../components/global/TableSkeleton";
import Pagination from "../../components/global/Pagination";
import useListParams, { useClampPage, useSearchBox } from "../../lib/listParams";

export default function Location() {
  const { get, pageOf, update } = useListParams();
  const page = pageOf();
  const query = get("q");
  const [search, setSearch] = useSearchBox(query, update);
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["locationstates"],
    queryFn: getTopLocation,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const { data: LoggedUser, isLoading: LoggedUserLoading, refetch: LoggedUserRefetch, isFetching: LoggedUserFetching, } = useQuery({
    queryKey: ["logedUser", page, query],
    queryFn: () => getLoggedUser({ page, search: query }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= LoggedUser?.pagination?.totalPages) {
      update({ page: newPage > 1 ? newPage : "" });
    }
  };
  useClampPage(page, LoggedUser?.pagination?.totalPages, update);
  const isRefreshing = isFetching || LoggedUserFetching;
  const handleRefresh = () => {
    if (isRefreshing) return;
    refetch();
    LoggedUserRefetch();
  };


  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="IP location tracking"
        description="Monitor user login locations and activity."
        actions={
          <Button variant="secondary" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </Button>
        }
      />

      <Section title="Top locations">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {isLoading ? (
            <StatsSkeleton count={4} />
          ) : !data?.data?.length ? (
            <p className="col-span-full py-4 text-center text-sm text-ink-500">No location data yet.</p>
          ) : (
            data?.data?.map((item, i) => (
              <div key={i} className="rounded-xl border border-ink-900/[0.12] bg-white/50 p-4">
                <p className="truncate text-[13px] text-ink-500">{item?.state ? item?.state : "N/A"}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{item?.count}</p>
              </div>
            ))
          )}
        </div>
      </Section>

      <Section
        title="Recent logins"
        flush
        actions={
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              placeholder="Search logins"
              aria-label="Search logins"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-56 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th className={TH}>User</th>
                <th className={TH}>IP address</th>
                <th className={TH}>Location</th>
                <th className={TH}>Device</th>
                <th className={TH}>Login time</th>
              </tr>
            </thead>
            <tbody>
              {LoggedUserLoading ? (
                <TableSkeleton rows={6} columns={5} />
              ) : !LoggedUser?.data?.length ? (
                <tr>
                  <td colSpan="5">
                    <EmptyState icon={MapPin} title="No logins found">
                      {search ? "Try a different name or email." : "User logins will appear here."}
                    </EmptyState>
                  </td>
                </tr>
              ) : (
                LoggedUser?.data?.map((item, idx) => (
                  <tr key={item?._id || idx} className={TR}>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <Avatar name={item?.user?.name || "U"} size="sm" />
                        <div className="min-w-0">
                          <p title={item?.user?.name || "N/A"} className="max-w-[200px] truncate font-medium text-ink">
                            {item?.user?.name || "N/A"}
                          </p>
                          <p className="max-w-[200px] truncate text-[13px] text-ink-500">{item?.user?.email || "N/A"}</p>
                        </div>
                      </div>
                    </td>
                    <td className={TD}>
                      <span className="rounded-md bg-ink-100 px-2 py-1 font-mono text-xs text-ink-700">
                        {item?.ipAddress || "N/A"}
                      </span>
                    </td>
                    <td className={TD}>
                      <p className="font-medium text-ink">{item?.city || "N/A"}</p>
                      <p className="text-[13px] text-ink-500">{item?.state || "N/A"}</p>
                    </td>
                    <td className={TD}>{item?.deviceType?.toUpperCase() || "N/A"}</td>
                    <td className={`${TD} whitespace-nowrap`}>
                      {new Date(item?.createdAt).toLocaleString("en-US", {
                        month: "short",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-ink-900/10 px-4 pb-3">
          <Pagination
            pagination={{
              currentPage: page,
              totalPages: LoggedUser?.pagination?.totalPages || 1,
            }}
            onPageChange={handlePageChange}
          />
        </div>
      </Section>
    </div>
  );
}
