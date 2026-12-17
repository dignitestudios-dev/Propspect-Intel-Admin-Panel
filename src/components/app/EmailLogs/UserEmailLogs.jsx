import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEmailLogs } from "../../../lib/query/queryFn";
import Dialog from "../../../ui/Dialog";
import EmptyState from "../../../ui/EmptyState";
import Pagination from "../../global/Pagination";
import { ListSkeleton } from "../../global/TableSkeleton";
import { AthleteLink, RecipientList, formatSentAt } from "./parts";

/** Drawer with the profile emails one user has sent. */
export default function UserEmailLogs({ user, onClose }) {
  const [page, setPage] = useState(1);
  const userId = user?._id;

  useEffect(() => setPage(1), [userId]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["emailLogs", "user", userId, page],
    queryFn: () => getEmailLogs({ userId, page }),
    enabled: !!userId,
  });

  return (
    <Dialog
      open={!!user}
      onClose={onClose}
      variant="drawer"
      title="Email logs"
      description={user?.name ? `Profiles emailed by ${user.name}` : undefined}
    >
      {isLoading ? (
        <ListSkeleton rows={4} />
      ) : isError ? (
        <EmptyState title="Couldn't load email logs">Close this panel and try again.</EmptyState>
      ) : !data?.data?.length ? (
        <EmptyState title="No emails yet">This user hasn&apos;t emailed a profile.</EmptyState>
      ) : (
        <div className="space-y-3">
          {data.data.map((log) => (
            <div key={log._id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-semibold text-ink">
                  <AthleteLink log={log} />
                </p>
                <span className="shrink-0 text-[11px] tabular-nums text-ink-400">{formatSentAt(log.createdAt)}</span>
              </div>
              <div className="mt-2 border-t border-ink-900/10">
                <RecipientList recipients={log.recipients} />
              </div>
            </div>
          ))}
          <Pagination compact pagination={data.pagination} onPageChange={setPage} />
        </div>
      )}
    </Dialog>
  );
}
