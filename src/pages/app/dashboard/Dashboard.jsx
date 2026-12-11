import { useState } from "react";
import { UserPlus, Trophy, BellRing, Eye, ChevronRight, Inbox } from "lucide-react";
import { useNavigate } from "react-router";
import Header from "../../../components/dashboard/Header";
import State from "../../../components/dashboard/State";
import { Emptyimg, prospectLogo } from "../../../assets/export";
import AddUserModal from "../../../components/app/User/AddUserModal";
import CreatePushNotificationModal from "../../../components/app/Notification/CreatePushNotificationModal";
import AddAthleteModal from "../../../components/athlete/AddAthleteModal";
import AthleteAiModal from "../../../components/athlete/AthleteAiModal";
import { useAuth } from "../../../lib/store/hook";
import { useQuery } from "@tanstack/react-query";
import {
  getAdminStats,
  getAthleteRequest,
  getMostViewAthlete,
  getUsers,
} from "../../../lib/query/queryFn";
import TableSkeleton, { ListSkeleton } from "../../../components/global/TableSkeleton";
import Pagination from "../../../components/global/Pagination";
import SuccessModal from "../../../components/global/SuccessModal";
import Section from "../../../ui/Section";
import Badge from "../../../ui/Badge";
import Avatar from "../../../ui/Avatar";
import Button from "../../../ui/Button";
import Segmented from "../../../ui/Segmented";
import EmptyState from "../../../ui/EmptyState";
import { TABLE, THEAD, TH, TR, TD } from "../../../ui/table";
import useListParams from "../../../lib/listParams";

/** Branching connector: athlete -> app logo -> requesting user. */
function RequestLink() {
  const left = "M0 4 H12 C20 4 20 12 28 12 H48 M0 20 H12 C20 20 20 12 28 12";
  const right = "M0 12 H20 C28 12 28 4 36 4 H48 M20 12 C28 12 28 20 36 20 H48";
  return (
    <div className="hidden shrink-0 items-center px-3 sm:flex" aria-hidden="true">
      <svg viewBox="0 0 48 24" className="h-6 w-12 shrink-0 text-signal" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d={left} />
        <circle cx="28" cy="12" r="2" fill="currentColor" stroke="none" />
      </svg>
      <span className="mx-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white bg-white shadow-card ring-2 ring-signal/20">
        <img src={prospectLogo} alt="" className="h-5 w-5 object-contain" />
      </span>
      <svg viewBox="0 0 48 24" className="h-6 w-12 shrink-0 text-signal" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d={right} />
        <circle cx="20" cy="12" r="2" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  // Each list on this page keeps its own filter and page in the address bar.
  const { get, pageOf, update } = useListParams();
  const active = get("requests", "All");
  const setActive = (v) => update({ requests: v === "All" ? "" : v, reqPage: "" }, { replace: true });
  const popularactive = get("views", "7d");
  const setpopularActive = (v) => update({ views: v === "7d" ? "" : v, viewPage: "" }, { replace: true });
  const [isSuccess, setIsSuccess] = useState(false);
  const [requestSendModal, setRequestSendModal] = useState(false);
  const [isAddAthleteModalOpen, setIsAddAthleteModalOpen] = useState(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [aiModal, setAiModal] = useState(false);
  const statsFilter = get("stats", "7d");
  const setStatsFilter = (v) => update({ stats: v === "7d" ? "" : v }, { replace: true });
  const [userStatus, setUserStatus] = useState("Active");
  const page = pageOf("reqPage");
  const userPage = pageOf("userPage");
  const mostViewPage = pageOf("viewPage");
  const appliedStartDate = get("from");
  const appliedEndDate = get("to");
  const [startDate, setStartDate] = useState(appliedStartDate);
  const [endDate, setEndDate] = useState(appliedEndDate);
  const statusFilter = get("status", "All");
  const [successType, setSuccessType] = useState("");

  const statusTones = {
    pending: "warn",
    declined: "danger",
    updated: "success",
  };
  const dateInput =
    "h-9 rounded-lg border border-ink-900/[0.12] bg-white/70 px-2.5 text-[13px] text-ink shadow-card focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20";
  const filters = ["All", "Pending", "Contacted"];
  const popularfilters = ["7d", "1m", "3m", "6m", "1y"];

  const { data, isLoading } = useQuery({
    queryKey: ["adminstats", statsFilter],
    queryFn: () => getAdminStats({ statsFilter }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  const { data: athleteData, isLoading: athleteLoading } = useQuery({
    queryKey: ["athleteRequest", page, active],
    queryFn: () => getAthleteRequest({ page, active }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });

  const { data: athleteMostViewData, isLoading: athleteMostViewLoading } =
    useQuery({
      queryKey: ["athleteMostView", mostViewPage, popularactive],
      queryFn: () => getMostViewAthlete({ page: mostViewPage, popularactive }),
      keepPreviousData: true,
      staleTime: 1000 * 60 * 5,
    });

  const {
    data: userData,
    isLoading: userLoading,
    refetch: userRefetch,
  } = useQuery({
    queryKey: [
      "users",
      userPage,
      appliedStartDate,
      appliedEndDate,
      statusFilter,
    ],
    queryFn: () =>
      getUsers({
        page: userPage,
        search: "",
        startDate: appliedStartDate,
        endDate: appliedEndDate,
        statusFilter,
      }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= athleteData?.pagination?.totalPages) {
      update({ reqPage: newPage > 1 ? newPage : "" });
    }
  };

  const handleMostViewPageChange = (newPage) => {
    if (
      newPage >= 1 &&
      newPage <= athleteMostViewData?.pagination?.totalPages
    ) {
      update({ viewPage: newPage > 1 ? newPage : "" });
    }
  };
  const handleUserPageChange = (newPage) => {
    if (newPage >= 1 && newPage <= userData?.pagination?.totalPages) {
      update({ userPage: newPage > 1 ? newPage : "" });
    }
  };
  const getOrdinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <div className="w-full space-y-5">
      <Header
        user={user}
        setStatsFilter={setStatsFilter}
        statsFilter={statsFilter}
      />

      <State adminState={data} loading={isLoading} statsFilter={statsFilter} />

      <Section title="Quick actions" description="Common tasks, one click away.">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setIsAddAthleteModalOpen(true)}
            className="flex items-center gap-3 rounded-lg border border-ink-900/[0.12] bg-white/60 p-3 text-left text-[13px] font-medium text-ink shadow-card transition-colors hover:bg-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal/10 text-signal-700"><Trophy className="h-[18px] w-[18px]" /></span>
            Add new athlete
          </button>
          <button
            type="button"
            onClick={() => setIsAddUserModalOpen(true)}
            className="flex items-center gap-3 rounded-lg border border-ink-900/[0.12] bg-white/60 p-3 text-left text-[13px] font-medium text-ink shadow-card transition-colors hover:bg-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal/10 text-signal-700"><UserPlus className="h-[18px] w-[18px]" /></span>
            Add new user
          </button>
          <button
            type="button"
            onClick={() => setRequestSendModal(true)}
            className="flex items-center gap-3 rounded-lg border border-ink-900/[0.12] bg-white/60 p-3 text-left text-[13px] font-medium text-ink shadow-card transition-colors hover:bg-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal/10 text-signal-700"><BellRing className="h-[18px] w-[18px]" /></span>
            Send notification
          </button>
        </div>
      </Section>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[5fr_7fr]">
        <Section
          title="Most viewed athletes"
          flush
          className="flex flex-col"
          bodyClassName="flex-1"
          actions={
            <Segmented
              label="Time range"
              value={popularactive}
              onChange={setpopularActive}
              options={popularfilters.map((f) => ({ value: f, label: f }))}
            />
          }
        >
          <div className="relative h-[560px] xl:h-full xl:min-h-[560px]">
           <div className="absolute inset-0 overflow-y-auto">
            {athleteMostViewLoading ? (
              <ListSkeleton />
            ) : athleteMostViewData?.data?.length === 0 ? (
              <EmptyState icon={Eye} title="No viewed athletes yet">
                Athletes will appear here once users start opening profiles.
              </EmptyState>
            ) : (
              athleteMostViewData?.data?.map((item, index) => {
                const athleteId = item?.athleteId || item?._id || item?.id;
                const openAthlete = () => {
                  if (athleteId) navigate(`/app/athlete-details/${athleteId}`);
                };
                return (
                <div
                  key={index}
                  role="link"
                  tabIndex={0}
                  aria-label={`View ${item?.name || "athlete"} details`}
                  onClick={openAthlete}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openAthlete();
                    }
                  }}
                  className="group flex cursor-pointer items-center justify-between gap-3 border-b border-ink-900/[0.07] px-5 py-3 transition-colors last:border-none hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-8 shrink-0 text-[13px] font-semibold tabular-nums text-ink-500">
                      {getOrdinal(index + 1)}
                    </span>
                    <Avatar src={item?.image || Emptyimg} name={item?.name} size="sm" />
                    <p className="min-w-0 truncate text-[13px] font-medium text-ink">{item?.name}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone="success" dot={false}>
                      {item?.totalViews || 0} views
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </div>
                </div>
                );
              })
            )}
           </div>
          </div>
        </Section>

        <Section
          title="Athlete requests"
          flush
          actions={
            <Segmented
              label="Request status"
              value={active}
              onChange={setActive}
              options={filters.map((f) => ({ value: f, label: f }))}
            />
          }
        >
          <div className="h-[560px] overflow-y-auto">
            {athleteLoading ? (
              <ListSkeleton />
            ) : athleteData?.data?.length === 0 ? (
              <EmptyState icon={Inbox} title="No athlete requests">Requests from users will show up here.</EmptyState>
            ) : (
              athleteData?.data?.map((item, index) => {
                const statusKey = item?.status?.toLowerCase();
                const athleteId = item?.athlete?._id || item?.athlete?.id;
                const openRequests = () => {
                  if (!athleteId) return;
                  navigate(`/app/athlete-interests/${athleteId}`, {
                    state: {
                      athlete: {
                        _id: athleteId,
                        basicInfo: {
                          name: item?.athlete?.name,
                          image: item?.athlete?.image,
                          status: item?.athlete?.status,
                        },
                        intrestStats: item?.athlete?.intrestStats,
                      },
                    },
                  });
                };

                return (
                  <div
                    key={index}
                    role="link"
                    tabIndex={0}
                    aria-label={`View requests for ${item?.athlete?.name || "athlete"}`}
                    onClick={openRequests}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openRequests();
                      }
                    }}
                    className="group flex cursor-pointer flex-col gap-3 border-b border-ink-900/[0.07] px-5 py-4 transition-colors last:border-none hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal/50 sm:flex-row sm:items-center sm:gap-2"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                      <Avatar src={item?.athlete?.image || Emptyimg} name={item?.athlete?.name} size="lg" />
                      <div className="min-w-0">
                        <p className="line-clamp-2 break-all text-[13px] font-semibold leading-snug text-ink">
                          {item?.athlete?.name}
                        </p>
                        <p className="text-xs text-ink-400">Athlete</p>
                      </div>
                    </div>

                    <RequestLink />

                    <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                      <Avatar src={item?.user?.profilePicture} name={item?.user?.name} size="md" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-ink-400">Requested by</p>
                        <p className="truncate text-[13px] font-semibold text-ink">{item?.user?.name}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:pl-2">
                      <Badge tone={statusTones[statusKey] || "neutral"}>
                        {item?.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1).toLowerCase() : "Unknown"}
                      </Badge>
                      <ChevronRight className="h-4 w-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className="border-t border-ink-900/10 px-4 pb-3">
            <Pagination
              pagination={
                athleteData?.pagination || { currentPage: 1, totalPages: 1 }
              }
              onPageChange={handlePageChange}
            />
          </div>
        </Section>
      </div>

      <Section
        title="Added users"
        flush
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-[13px] text-ink-500">
              Start
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={dateInput}
              />
            </label>
            <label className="flex items-center gap-1.5 text-[13px] text-ink-500">
              End
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={dateInput}
              />
            </label>
            <Button
              variant="primary"
              onClick={() => {
                update({ from: startDate, to: endDate, userPage: "" }, { replace: true });
              }}
            >
              Apply
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                update({ from: "", to: "", userPage: "" }, { replace: true });
                userRefetch();
              }}
            >
              Clear
            </Button>
            <select
              value={statusFilter}
              onChange={(e) => update({ status: e.target.value === "All" ? "" : e.target.value, userPage: "" }, { replace: true })}
              aria-label="User status"
              className={dateInput}
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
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
              </tr>
            </thead>

            <tbody>
              {userLoading ? (
                <TableSkeleton columns={5} />
              ) : userData?.data?.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    <EmptyState title="No users found">Try a different date range or status.</EmptyState>
                  </td>
                </tr>
              ) : (
                userData?.data?.map((user, index) => (
                  <tr key={index} className={TR}>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <Avatar src={user?.profilePicture} name={user?.name} size="sm" />
                        <span className="font-medium text-ink">{user.name}</span>
                      </div>
                    </td>

                    <td className={TD}>{user.email}</td>

                    <td className={TD}>
                      <span className="tracking-widest text-ink-400">{"********"}</span>
                    </td>

                    <td className={TD}>{user.subscriptionPlan}</td>

                    <td className={TD}>
                      <Badge tone={user.isActive ? "success" : "warn"}>
                        {user.isActive ? "Active" : "Archived"}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-ink-900/10 px-4 pb-3">
          <Pagination
            pagination={userData?.pagination || { currentPage: 1, totalPages: 1 }}
            onPageChange={handleUserPageChange}
          />
        </div>
      </Section>
      {isAddUserModalOpen && (
        <AddUserModal
          setIsAddUserModalOpen={setIsAddUserModalOpen}
          userStatus={userStatus}
          setUserStatus={setUserStatus}
          successType={successType}
          setSuccessType={setSuccessType}
          refetch={userRefetch}
        />
      )}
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
          message={"Notification Sent"}
          title={"Notification has been sent Successfully"}
        />
      )}
      {isAddAthleteModalOpen && (
        <AddAthleteModal
          onClick={() => setIsAddAthleteModalOpen(false)}
          handleAiModal={() => {
            setAiModal(true);
            setIsAddAthleteModalOpen(false);
          }}
        />
      )}
      {aiModal && <AthleteAiModal onClick={() => setAiModal(false)} />}
    </div>
  );
}
