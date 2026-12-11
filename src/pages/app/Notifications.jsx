import { useState } from "react";
import { Search, Plus, Trash2, Bell, Eye } from "lucide-react";
import Dialog from "../../ui/Dialog";
import Avatar from "../../ui/Avatar";
import { formatDate } from "../../lib/helpers";
import Section, { PageHeader } from "../../ui/Section";
import Badge from "../../ui/Badge";
import Button from "../../ui/Button";
import EmptyState from "../../ui/EmptyState";
import Segmented from "../../ui/Segmented";
import { TABLE, THEAD, TH, TR, TD } from "../../ui/table";
import CreatePushNotificationModal from "../../components/app/Notification/CreatePushNotificationModal";
import DeleteModal from "../../components/global/DeleteModal";
import SuccessModal from "../../components/global/SuccessModal";
import { useQuery } from "@tanstack/react-query";
import { getNotification } from "../../lib/query/queryFn";
import TableSkeleton from "../../components/global/TableSkeleton";
import Pagination from "../../components/global/Pagination";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import useListParams, { useClampPage, useSearchBox } from "../../lib/listParams";

export default function Notifications() {
  const { get, pageOf, update } = useListParams();
  const activeTab = get("tab", "All");
  const setActiveTab = (tab) => update({ tab: tab === "All" ? "" : tab, page: "" });
  const [requestSendModal, setRequestSendModal] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const query = get("q");
  const [search, setSearch] = useSearchBox(query, update);
  const [selectedId, setSelectedId] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const page = pageOf();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["notification", page, query, activeTab],
    queryFn: () =>
      getNotification({ page, search: query, activeTab }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data?.pagination?.totalPages) {
      update({ page: newPage > 1 ? newPage : "" });
    }
  };
  useClampPage(page, data?.pagination?.totalPages, update);
  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const response = await axiosinstance.delete(
        `/notification/${selectedId}`,
      );
      if (response.status === 200 || response.status === 201) {
        SuccessToast(response?.data?.message);
        setIsDelete(false);
        refetch();
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message);
    } finally {
      setIsDeleteLoading(false);
    }
  };
  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Push notifications"
        description="Send and manage push notifications to your users."
        actions={
          <Button variant="primary" onClick={() => setRequestSendModal(true)}>
            <Plus className="h-4 w-4" />
            New notification
          </Button>
        }
      />

      <Section title="Sent notifications" flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 px-4 py-3">
          <Segmented
            label="Audience"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: "All", label: "All" },
              { value: "Specific Users", label: "Specific users" },
            ]}
          />
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              placeholder="Search notifications"
              aria-label="Search notifications"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-56 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th className={TH}>Title</th>
                <th className={TH}>Description</th>
                <th className={TH}>{activeTab === "All" ? "User type" : "Audience"}</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton rows={5} columns={4} />
              ) : !data?.data?.length ? (
                <tr>
                  <td colSpan="4">
                    <EmptyState icon={Bell} title="No notifications found">
                      {search ? "Try a different search." : "Notifications you send will appear here."}
                    </EmptyState>
                  </td>
                </tr>
              ) : (
                data?.data?.map((item, index) => (
                  <tr key={index} className={`${TR} cursor-pointer`} onClick={() => setViewItem(item)}>
                    <td className={`${TD} max-w-[220px] font-medium text-ink`}>
                      <span className="block truncate" title={item.title}>{item.title}</span>
                    </td>
                    <td className={`${TD} max-w-[420px] text-ink-500`}>
                      <span className="block truncate" title={item.description}>{item.description}</span>
                    </td>
                    <td className={TD}>
                      <div className="flex items-center gap-2">
                        <Badge tone="info" dot={false}>{item.notificationType}</Badge>
                        {item.user?.name && (
                          <span className="max-w-[140px] truncate text-xs text-ink-500" title={item.user.email}>
                            {item.user.name}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={TD}>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`View notification ${item.title}`}
                          title="View details"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewItem(item);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete notification ${item.title}`}
                          title="Delete"
                          className="hover:!bg-red-50 hover:!text-red-600"
                          onClick={(e) => {
                            e.stopPropagation();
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

      {requestSendModal && (
        <CreatePushNotificationModal
          isOpen={requestSendModal}
          onClick={() => {
            setRequestSendModal(false);
          }}
          onNext={() => {
            setRequestSendModal(false);
            setIsSuccess(true);
          }}
        />
      )}
      {isSuccess && (
        <SuccessModal
          onClick={() => {
            setIsSuccess(false);
          }}
          title={"Notification sent"}
          message={"Notification has been sent successfully."}
        />
      )}
      <Dialog
        open={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Notification details"
        footer={
          <Button variant="secondary" onClick={() => setViewItem(null)}>
            Close
          </Button>
        }
      >
        {viewItem && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-ink-500">Title</p>
              <p className="mt-1 break-words text-sm font-semibold text-ink">{viewItem.title}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <p className="text-xs font-medium text-ink-500">Sent to</p>
                <div className="mt-1">
                  <Badge tone="info" dot={false}>{viewItem.notificationType}</Badge>
                </div>
              </div>
              {viewItem.createdAt && (
                <div>
                  <p className="text-xs font-medium text-ink-500">Sent on</p>
                  <p className="mt-1 text-sm text-ink">{formatDate(viewItem.createdAt)}</p>
                </div>
              )}
            </div>
            {viewItem.user && (
              <div>
                <p className="text-xs font-medium text-ink-500">Recipient</p>
                <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-ink-900/[0.12] bg-white/50 p-3">
                  <Avatar src={viewItem.user.profilePicture} name={viewItem.user.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{viewItem.user.name}</p>
                    <p className="truncate text-xs text-ink-500">{viewItem.user.email}</p>
                  </div>
                </div>
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-ink-500">Description</p>
              <p className="mt-1 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-ink-900/[0.12] bg-white/50 p-3 text-sm leading-relaxed text-ink-700">
                {viewItem.description}
              </p>
            </div>
          </div>
        )}
      </Dialog>

      {isDelete && (
        <DeleteModal
          loading={isDeleteLoading}
          isOpen={isDelete}
          onClick={() => setIsDelete(false)}
          onNext={handleDelete}
          message={"This notification will be permanently deleted."}
          title={"Delete notification?"}
        />
      )}
    </div>
  );
}
