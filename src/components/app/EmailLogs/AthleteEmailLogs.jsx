import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEmailLogs } from "../../../lib/query/queryFn";
import EmptyState from "../../../ui/EmptyState";
import Dialog from "../../../ui/Dialog";
import Pagination from "../../global/Pagination";
import { ListSkeleton } from "../../global/TableSkeleton";
import { RecipientList, SenderLink, formatSentAt } from "./parts";

/** Drawer: who has emailed this athlete's profile, and to which addresses. */
export default function AthleteEmailLogs({ athleteId, open, onClose }) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["emailLogs", "athlete", athleteId, page],
    queryFn: () => getEmailLogs({ athleteId, page }),
    enabled: open && !!athleteId,
  });

  return (
    <Dialog open={open} onClose={onClose} variant="drawer" title="Email logs" description="Who has emailed this profile.">
      {isLoading ? (
        <ListSkeleton rows={3} />
      ) : isError ? (
        <EmptyState title="Couldn't load email logs">Refresh the page to try again.</EmptyState>
      ) : !data?.data?.length ? (
        <EmptyState title="No emails yet">Nobody has emailed this profile.</EmptyState>
      ) : (
        <>
          <ul className="divide-y divide-ink-900/10">
            {data.data.map((log) => (
              <li key={log._id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink">
                      <SenderLink user={log.sentBy} />
                    </p>
                    <p className="break-all text-xs text-ink-500">{log.sentBy?.email}</p>
                  </div>
                  <span className="text-[11px] tabular-nums text-ink-400">{formatSentAt(log.createdAt)}</span>
                </div>
                <div className="mt-2 rounded-lg bg-white/45 px-3">
                  <RecipientList recipients={log.recipients} />
                </div>
              </li>
            ))}
          </ul>
          <Pagination compact pagination={data.pagination} onPageChange={setPage} />
        </>
      )}
    </Dialog>
  );
}
