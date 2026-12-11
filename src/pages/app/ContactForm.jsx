import { useState } from "react";
import { Search, Eye, Reply, Trash2, Inbox } from "lucide-react";
import Section, { PageHeader } from "../../ui/Section";
import Badge from "../../ui/Badge";
import Button from "../../ui/Button";
import EmptyState from "../../ui/EmptyState";
import Segmented from "../../ui/Segmented";
import { TABLE, THEAD, TH, TR, TD } from "../../ui/table";
import MessageDetailModal from "../../components/app/ContactForm/MessageDetailModal";
import MessageReplyModal from "../../components/app/ContactForm/MessageReplyModal";
import DeleteModal from "../../components/global/DeleteModal";
import ReplyDetailModal from "../../components/app/ContactForm/ReplyDetailModal";
import SuccessModal from "../../components/global/SuccessModal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getContact, getContactById, getContactStats } from "../../lib/query/queryFn";
import { formatDate } from "../../lib/helpers";
import TableSkeleton from "../../components/global/TableSkeleton";
import StatsSkeleton from "../../components/global/StatsSkeleton";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import Pagination from "../../components/global/Pagination";
import useListParams, { useClampPage, useSearchBox } from "../../lib/listParams";


const ContactForm = () => {
  const queryClient = useQueryClient()
  const { get, pageOf, update } = useListParams();
  const activeTab = get("tab", "All");
  const page = pageOf();
  const query = get("q");
  const [search, setSearch] = useSearchBox(query, update);
  const [viewMessage, setViewMessage] = useState(false);
  const [replyMessage, setReplyMessage] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [viewReply, setViewReply] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedId, setSelectedId] = useState('')
  const [deleteloading, setDeleteLoading] = useState(false)

  const { data: contactstats, isLoading: contactStatsLoading, refetch: fetchStats } = useQuery({
    queryKey: ["contactstats"],
    queryFn: () => getContactStats(),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["contact", query, activeTab, page],
    queryFn: () => getContact({ search: query, activeTab, page }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,

  });
  const { data: contactData, isLoading: contactbyIdLoading, isError: contactbyIdError, refetch: fetchById } = useQuery({
    queryKey: ["contactbyId", selectedId],
    queryFn: () => getContactById(selectedId),
    enabled: !!selectedId,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  // Only trust the record that matches the selected row, and tell the modals while it is still loading.
  const contactbyId = contactData?._id === selectedId ? contactData : undefined;
  const contactDetailLoading = !!selectedId && !contactbyId && !contactbyIdError;

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      const response = await axiosinstance.delete(`/contact/${selectedId}`)
      if (response?.status === 200 || response?.status === 201) {
        SuccessToast(response?.data?.message)
        setIsDelete(false)
        queryClient.refetchQueries(["contact", query, "All"])
        fetchStats()
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message)
    } finally {
      setDeleteLoading(false)
    }
  }


  const handleTabChange = (tab) => {
    update({ tab: tab === "All" ? "" : tab, page: "" })

  }
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data?.pagination?.totalPages) {
      update({ page: newPage > 1 ? newPage : "" });
    }
  };
  useClampPage(page, data?.pagination?.totalPages, update);
  return (
    <div className="w-full space-y-5">
      <PageHeader title="Contact queries" description="Manage and respond to customer inquiries." />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {contactStatsLoading ? (
          <StatsSkeleton count={3} />
        ) : (
          [
            { label: "New queries", value: contactstats?.newQueries },
            { label: "Replied", value: contactstats?.repliedQueries },
            { label: "This week", value: contactstats?.thisWeekQueries },
          ].map((item, i) => (
            <div key={i} className="card p-4">
              <p className="text-[13px] text-ink-500">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{item.value ?? 0}</p>
            </div>
          ))
        )}
      </div>

      <Section title="Inbox" flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 px-4 py-3">
          <Segmented
            label="Query status"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              { value: "All", label: "All" },
              { value: "Replied", label: "Replied" },
            ]}
          />
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              placeholder="Search queries"
              aria-label="Search queries"
              onChange={(e) => setSearch(e.target.value)}
              value={search}
              className="h-8 w-56 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th className={TH}>Contact</th>
                <th className={TH}>{activeTab === "All" ? "Message preview" : "Original message"}</th>
                <th className={TH}>{activeTab === "All" ? "Status" : "Reply"}</th>
                <th className={TH}>Date</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <TableSkeleton rows={5} columns={5} />
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    <EmptyState icon={Inbox} title="No queries found">
                      {search ? "Try a different name or email." : "New contact queries will appear here."}
                    </EmptyState>
                  </td>
                </tr>
              ) : (
                data?.data?.map((item) => (
                  <tr key={item._id} className={`${TR} align-top`}>
                    <td className={TD}>
                      <p className="font-medium text-ink">{item.name}</p>
                      <p className="text-[13px] text-ink-500">{item.email}</p>
                    </td>

                    <td className={`${TD} max-w-xs whitespace-pre-wrap break-words leading-relaxed`}>
                      <span className="line-clamp-3">{item.message}</span>
                    </td>

                    {activeTab === "All" ? (
                      <td className={TD}>
                        <Badge tone={item.emailStatus === "Replied" ? "success" : "warn"}>{item.emailStatus}</Badge>
                      </td>
                    ) : (
                      <td className={`${TD} max-w-xs whitespace-pre-wrap break-words leading-relaxed`}>
                        {item.reply ? (
                          <span className="line-clamp-3">{item.reply}</span>
                        ) : (
                          <span className="italic text-ink-400">No reply yet</span>
                        )}
                      </td>
                    )}

                    <td className={`${TD} whitespace-nowrap`}>
                      {formatDate(activeTab === "All" ? item.createdAt : item.updatedAt)}
                    </td>

                    <td className={TD}>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`View message from ${item.name}`}
                          title="View"
                          onClick={() => {
                            if (item.emailStatus === "Replied") {
                              setSelectedId(item?._id);
                              setViewReply(true);
                              fetchById();
                            } else {
                              setSelectedId(item?._id);
                              setViewMessage(true);
                              fetchById();
                            }
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>

                        {activeTab === "All" && item.emailStatus === "Pending" && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Reply to ${item.name}`}
                            title="Reply"
                            onClick={() => {
                              setSelectedId(item?._id);
                              setViewMessage(false);
                              setReplyMessage(true);
                            }}
                          >
                            <Reply className="h-4 w-4" />
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete message from ${item.name}`}
                          title="Delete"
                          className="hover:!bg-red-50 hover:!text-red-600"
                          onClick={() => {
                            setSelectedId(item?._id);
                            setIsDelete(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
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
            onPageChange={handlePageChange}
          />
        </div>
      </Section>

      {viewMessage && (
        <MessageDetailModal
          isOpen={viewMessage}
          onClick={() => {
            setViewMessage(false);
          }}
          onNext={() => {
            setViewMessage(false);
            setReplyMessage(true);
          }}
          contactDetail={contactbyId}
          loading={contactDetailLoading}
        />
      )}
      {viewReply && (
        <ReplyDetailModal
          isOpen={viewMessage}
          onClick={() => {
            setViewReply(false);
          }}
          title="Email verified"
          description="Your email has been verified successfully."
          contactDetail={contactbyId}
          loading={contactDetailLoading}
        />
      )}
      {replyMessage && (
        <MessageReplyModal
          isOpen={replyMessage}
          onClick={() => {
            setReplyMessage(false);
          }}
          onNext={() => {
            setReplyMessage(false);
            setIsSuccess(true);
          }}
          contactDetail={contactbyId}
          loading={contactDetailLoading}
        />
      )}
      {isSuccess && (
        <SuccessModal
          onClick={() => {
            setIsSuccess(false);
          }}
          title={"Mail sent"}
          message={"Mail has been sent to the user."}
        />
      )}
      {isDelete && (
        <DeleteModal
          isOpen={isDelete}
          onClick={() => {
            setIsDelete(false);
          }}
          loading={deleteloading}
          onNext={handleDelete}
          message={"This message will be permanently deleted."}
          title={"Delete message?"}
        />
      )}
    </div>
  );
};

export default ContactForm;
