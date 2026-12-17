import { useQuery } from "@tanstack/react-query";
import { Eye, Mail, Search } from "lucide-react";
import { getEmailLog, getEmailLogs } from "../../lib/query/queryFn";
import useListParams, { useClampPage, useSearchBox } from "../../lib/listParams";
import Pagination from "../../components/global/Pagination";
import TableSkeleton, { ListSkeleton } from "../../components/global/TableSkeleton";
import {
  AthleteLink,
  RecipientList,
  SenderLink,
  StatusSummary,
  formatSentAt,
} from "../../components/app/EmailLogs/parts";
import Section, { PageHeader } from "../../ui/Section";
import Segmented from "../../ui/Segmented";
import Button from "../../ui/Button";
import Dialog from "../../ui/Dialog";
import EmptyState from "../../ui/EmptyState";
import { TABLE, THEAD, TH, TR, TD } from "../../ui/table";

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "sent", label: "Sent" },
  { value: "failed", label: "Failed" },
];

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-ink-500">{label}</dt>
      <dd className="mt-0.5 text-[13px] text-ink">{children}</dd>
    </div>
  );
}

function LogDetails({ id, onClose }) {
  const { data: log, isLoading, isError } = useQuery({
    queryKey: ["emailLog", id],
    queryFn: () => getEmailLog(id),
    enabled: !!id,
  });

  return (
    <Dialog open={!!id} onClose={onClose} title="Email details">
      {isLoading ? (
        <ListSkeleton rows={3} />
      ) : isError || !log ? (
        <EmptyState title="Couldn't load this log">It may not exist any more.</EmptyState>
      ) : (
        <dl className="space-y-4">
          <Detail label="Sent by">
            <SenderLink user={log.sentBy} />
            {log.sentBy?.email && <span className="block text-ink-500">{log.sentBy.email}</span>}
          </Detail>
          <Detail label="Athlete">
            <AthleteLink log={log} />
          </Detail>
          <Detail label="Sent at">{formatSentAt(log.createdAt)}</Detail>
          <Detail label="Recipients">
            <RecipientList recipients={log.recipients} />
          </Detail>
        </dl>
      )}
    </Dialog>
  );
}

export default function EmailLogs() {
  const { get, pageOf, update } = useListParams();
  const page = pageOf();
  const status = get("status");
  const recipient = get("q");
  const openId = get("log");
  const [search, setSearch] = useSearchBox(recipient, update);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["emailLogs", page, status, recipient],
    queryFn: () => getEmailLogs({ page, status, recipient: recipient.trim() }),
  });
  useClampPage(page, data?.pagination?.totalPages, update);

  return (
    <div className="w-full space-y-5">
      <PageHeader title="Email logs" description="Athlete profiles that users have emailed." />

      <Section
        title="All emails"
        flush
        actions={
          <>
            <Segmented
              label="Delivery status"
              value={status}
              onChange={(v) => update({ status: v, page: "" })}
              options={STATUS_OPTIONS}
            />
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                placeholder="Full recipient email"
                aria-label="Filter by recipient email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-64 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
              />
            </div>
          </>
        }
      >
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th className={TH}>Sent by</th>
                <th className={TH}>Athlete</th>
                <th className={TH}>Recipients</th>
                <th className={TH}>Status</th>
                <th className={TH}>Sent at</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton rows={5} />
              ) : isError ? (
                <tr>
                  <td colSpan="6">
                    <EmptyState title="Couldn't load email logs">Check your connection and refresh the page.</EmptyState>
                  </td>
                </tr>
              ) : !data?.data?.length ? (
                <tr>
                  <td colSpan="6">
                    <EmptyState icon={Mail} title="No emails found">
                      {recipient || status ? "Try another filter. The email must be typed in full." : "Sent profiles will appear here."}
                    </EmptyState>
                  </td>
                </tr>
              ) : (
                data.data.map((log) => (
                  <tr key={log._id} className={TR}>
                    <td className={TD}>
                      <span className="block font-medium text-ink">
                        <SenderLink user={log.sentBy} />
                      </span>
                      <span className="block text-xs text-ink-500">{log.sentBy?.email}</span>
                    </td>
                    <td className={TD}>
                      <AthleteLink log={log} />
                    </td>
                    <td className={TD}>
                      <span className="block max-w-[220px] truncate">{log.recipients?.[0]?.email}</span>
                      {log.recipients?.length > 1 && (
                        <span className="text-xs text-ink-500">+{log.recipients.length - 1} more</span>
                      )}
                    </td>
                    <td className={TD}>
                      <StatusSummary recipients={log.recipients} />
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>{formatSentAt(log.createdAt)}</td>
                    <td className={TD}>
                      <div className="flex justify-end">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => update({ log: log._id })}
                          aria-label="View details"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-ink-900/10 px-4 pb-3">
          <Pagination
            pagination={data?.pagination || { currentPage: 1, totalPages: 1 }}
            onPageChange={(p) => update({ page: p > 1 ? p : "" })}
          />
        </div>
      </Section>

      <LogDetails id={openId} onClose={() => update({ log: "" }, { replace: true })} />
    </div>
  );
}
