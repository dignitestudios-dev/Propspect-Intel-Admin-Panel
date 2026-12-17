import { useCallback, useEffect, useRef, useState } from "react";

import { Monitor, Pencil, Trash2, Plus, Search, Users as UsersIcon, Mail } from "lucide-react";
import AddUserModal from "../../components/app/User/AddUserModal";
import DeleteModal from "../../components/global/DeleteModal";
import SuccessModal from "../../components/global/SuccessModal";
import {
  getStatesUsers,
  getUserActivity,
  getUsers,
} from "../../lib/query/queryFn";
import { useQuery } from "@tanstack/react-query";
import TableSkeleton from "../../components/global/TableSkeleton";
import axiosinstance from "../../axios";
import { ErrorToast } from "../../components/global/Toaster";
import Pagination from "../../components/global/Pagination";
import StatsSkeleton from "../../components/global/StatsSkeleton";
import { Logo, prospectLogo } from "../../assets/export";
import Section, { PageHeader } from "../../ui/Section";
import Badge from "../../ui/Badge";
import Avatar from "../../ui/Avatar";
import Button from "../../ui/Button";
import Dialog from "../../ui/Dialog";
import EmptyState from "../../ui/EmptyState";
import { TABLE, THEAD, TH, TR, TD } from "../../ui/table";
import UserEmailLogs from "../../components/app/EmailLogs/UserEmailLogs";
import useListParams, { useClampPage, useSearchBox } from "../../lib/listParams";

/** One timeline entry. Its rail segment draws down to the next entry the first time it scrolls into view. */
function TimelineRow({ isLast, children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  return (
    <div ref={ref} className="relative pb-5 pl-8">
      {!isLast && (
        <>
          <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-5 w-px bg-ink-200" />
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-[11px] top-5 w-px origin-top bg-signal transition-transform duration-700 ease-out motion-reduce:transition-none ${
              seen ? "scale-y-100" : "scale-y-0"
            }`}
          />
        </>
      )}
      <span
        className={`absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border bg-white shadow-card transition-colors duration-500 ${
          seen ? "border-signal" : "border-ink-200"
        }`}
      >
        <img src={prospectLogo} alt="" className="h-3.5 w-3.5 object-contain" />
      </span>
      <div className="min-w-0 pt-0.5">{children}</div>
    </div>
  );
}

export default function Users() {
  const containerRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [emailUser, setEmailUser] = useState(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [userStatus, setUserStatus] = useState("Active");
  const [isDelete, setIsDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { get, pageOf, update } = useListParams();
  const page = pageOf();
  const query = get("q");
  const [search, setSearch] = useSearchBox(query, update);
  const [successType, setSuccessType] = useState("");
  const [cursorId, setCursorId] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [activityList, setActivityList] = useState([]);
  const [userActivityLoading, setUserActivityLoading] = useState(false);

  const openActivityModal = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["users", page, query],
    queryFn: () => getUsers({ page, search: query }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  const {
    data: userState,
    isLoading: userLoading,
    isError: isErrorState,
  } = useQuery({
    queryKey: ["userStates"],
    queryFn: getStatesUsers,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });

  const {
    data: userActivity,
    isLoading: userActivityLoad,
    refetch: refetchUserActivity,
  } = useQuery({
    queryKey: ["userActivity", selectedUser?._id],
    queryFn: () => getUserActivity(selectedUser?._id, ""),
    enabled: !!selectedUser?._id,
    keepPreviousData: true,
  });

  const fetchUserActivity = useCallback(
    async (cursor = "") => {
      const isFirstLoad = cursor === "";

      if (isFirstLoad) {
        setUserActivityLoading(true);
        setLoadingMore(false);
      } else {
        if (loadingMore) return;
        setLoadingMore(true);
      }

      try {
        const res = await getUserActivity(selectedUser._id, cursor);
        const newData = res?.data || [];

        if (newData.length === 0) {
          setHasMore(false);
          return;
        }

        setActivityList((prev) => [...prev, ...newData]);
        setCursorId(newData[newData.length - 1]._id);
      } catch (err) {
        console.error("Failed to load activities", err);
      } finally {
        setUserActivityLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedUser, loadingMore],
  );

  useEffect(() => {
    if (selectedUser?._id) {
      setActivityList([]);
      setCursorId("");
      setHasMore(true);
      setLoadingMore(false);
      setUserActivityLoading(false);
      fetchUserActivity("");
    }
  }, [selectedUser?._id]);

  const handleScroll = () => {
    if (!containerRef.current || loadingMore || !hasMore || userActivityLoading)
      return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      fetchUserActivity(cursorId);
    }
  };
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const response = await axiosinstance.delete(`/user/${deleteId}`);
      if (response.status === 200) {
        refetch();
        setIsDelete(false);
        setDeleteId(null);
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message || "Failed to delete user");
    } finally {
      setDeleteLoading(false);
    }
  };
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data?.pagination?.totalPages) {
      update({ page: newPage > 1 ? newPage : "" });
    }
  };
  useClampPage(page, data?.pagination?.totalPages, update);

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="User management"
        description="Manage your application users."
        actions={
          <Button variant="primary" onClick={() => { setEditUser(null); setIsAddUserModalOpen(true); }}>
            <Plus className="h-4 w-4" />
            Add user
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {userLoading ? (
          <StatsSkeleton count={3} />
        ) : isErrorState ? (
          <div className="card col-span-3 p-4 text-center text-sm text-red-600">
            Couldn&apos;t load user statistics. Refresh the page to try again.
          </div>
        ) : (
          [
            { label: "Total users", value: userState?.totalUsers },
            { label: "New this month", value: userState?.newthisMonthUsers },
            { label: "Active users", value: userState?.activeUsers },
          ].map((item, i) => (
            <div key={i} className="card p-4">
              <p className="text-[13px] text-ink-500">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{item.value ?? 0}</p>
            </div>
          ))
        )}
      </div>

      <Section
        title="All users"
        flush
        actions={
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              placeholder="Search users"
              aria-label="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-56 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th className={TH}>User</th>
                <th className={TH}>Email</th>
                <th className={TH}>Password</th>
                <th className={TH}>Subscription</th>
                <th className={TH}>Status</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <TableSkeleton rows={5} />
              ) : isError ? (
                <tr>
                  <td colSpan="6">
                    <EmptyState title="Couldn't load users">Check your connection and refresh the page.</EmptyState>
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <EmptyState icon={UsersIcon} title="No users found">
                      {search ? "Try a different name or email." : "Added users will appear here."}
                    </EmptyState>
                  </td>
                </tr>
              ) : (
                data?.data?.map((user, index) => (
                  <tr key={index} className={TR}>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <Avatar src={user?.profilePicture} name={user?.name} size="sm" />
                        <span className="block max-w-[160px] truncate font-medium text-ink">{user?.name}</span>
                      </div>
                    </td>

                    <td className={TD}>{user?.email}</td>

                    <td className={TD}>
                      <span className="tracking-widest text-ink-400">{"********"}</span>
                    </td>

                    <td className={TD}>{user?.subscriptionPlan || "N/A"}</td>

                    <td className={TD}>
                      <Badge tone={user.isActive ? "success" : "warn"}>{user.isActive ? "Active" : "Inactive"}</Badge>
                    </td>

                    <td className={TD}>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openActivityModal(user)}
                          aria-label={`View activity for ${user?.name}`}
                          title="View activity"
                        >
                          <Monitor className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setEmailUser(user)}
                          aria-label={`View email logs for ${user?.name}`}
                          title="View email logs"
                        >
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => {
                            setEditUser(user);
                            setIsAddUserModalOpen(true);
                          }}
                          aria-label={`Edit ${user?.name}`}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => {
                            setDeleteId(user?._id);
                            setIsDelete(true);
                          }}
                          aria-label={`Delete ${user?.name}`}
                          title="Delete"
                          className="hover:!bg-red-50 hover:!text-red-600"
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

      {isAddUserModalOpen && (
        <AddUserModal
          setIsAddUserModalOpen={setIsAddUserModalOpen}
          userStatus={userStatus}
          setUserStatus={setUserStatus}
          editUser={editUser}
          setEditUser={setEditUser}
          refetch={refetch}
          setIsSuccess={setIsSuccess}
          successType={successType}
          setSuccessType={setSuccessType}
        />
      )}

      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        variant="drawer"
        title="User activity"
        description={selectedUser?.name ? `Recent activity for ${selectedUser.name}` : undefined}
      >
        <div
          className="-mx-5 -my-5 max-h-[calc(100dvh-5.5rem)] overflow-y-auto px-5 py-5"
          ref={containerRef}
          onScroll={handleScroll}
        >
          {userActivityLoading ? (
            <div className="space-y-3">
              <StatsSkeleton count={5} />
            </div>
          ) : activityList?.length > 0 ? (
            activityList?.map((event, index, arr) => {
              const date = new Date(event.createdAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });

              const time = new Date(event.createdAt).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              });

              const type = event.metaData?.type;
              const prevDate =
                index > 0
                  ? new Date(arr[index - 1].createdAt).toLocaleDateString("en-US", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : null;

              const showDate = date !== prevDate;
              const isLast = index === arr.length - 1;
              return (
                <div key={index}>
                  {showDate && (
                    <h3 className="mb-2 mt-3 text-xs font-semibold uppercase tracking-wider text-ink-500 first:mt-0">
                      {date}
                    </h3>
                  )}
                  <TimelineRow isLast={isLast}>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[13px] font-semibold text-ink">{event.title}</span>
                      <span className="shrink-0 text-[11px] tabular-nums text-ink-400">{time}</span>
                    </div>

                    {type === "ProfileView" && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <Avatar src={event.metaData?.athleteImg} name={event.metaData?.athleteName} size="xs" />
                        <span className="text-xs text-ink-600">{event.metaData?.athleteName}</span>
                      </div>
                    )}

                    {type === "Filters" && (
                      <div className="mt-1 space-y-0.5 text-xs text-ink-500">
                        {Object.entries(event.metaData?.filter || {}).map(([key, val]) => (
                          <div key={key}>
                            <span className="text-ink-400">{key}:</span> {String(val)}
                          </div>
                        ))}
                      </div>
                    )}

                    {type !== "ProfileView" && type !== "Filters" && event.description && (
                      <p className="mt-1 text-xs text-ink-500">{event.description}</p>
                    )}
                  </TimelineRow>
                </div>
              );
            })
          ) : (
            <EmptyState title="No activity yet">This user hasn&apos;t done anything we track.</EmptyState>
          )}
          {loadingMore && <p className="py-2 text-center text-xs text-ink-500">Loading more...</p>}
        </div>
      </Dialog>

      <UserEmailLogs user={emailUser} onClose={() => setEmailUser(null)} />

      {isDelete && (
        <DeleteModal
          isOpen={isDelete}
          onClick={() => setIsDelete(false)}
          onNext={handleDelete}
          message={"This user will be permanently deleted."}
          title={"Delete user?"}
          loading={deleteLoading}
        />
      )}
      {isSuccess && (
        <SuccessModal
          onClick={() => {
            setIsSuccess(false);
          }}
          title={`User ${successType}`}
          message={`User has been ${successType} successfully.`}
        />
      )}
    </div>
  );
}
