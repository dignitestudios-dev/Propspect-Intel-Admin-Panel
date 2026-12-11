
import React, { useState } from "react";
import { ArrowLeft, Mail, MessageSquare } from "lucide-react";
import Section from "../../ui/Section";
import Badge from "../../ui/Badge";
import Avatar from "../../ui/Avatar";
import Button from "../../ui/Button";
import EmptyState from "../../ui/EmptyState";
import { getInterestById } from "../../lib/query/queryFn";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";
import { formatDate } from "../../lib/helpers";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import { Emptyimg } from "../../assets/export";

export default function AthleteInterests() {
  const { id } = useParams();
  const navigate = useNavigate()
  const location = useLocation();
  const [loadingId, setLoadingId] = useState(null);
  const [actionType, setActionType] = useState("");
  const athlete = location.state?.athlete;
  const atheleteCount = location.state?.atheleteCount;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["Interest", id],
    queryFn: () => getInterestById(id),
    enabled: !!id,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  const handleStatusUpdate = async (id, status) => {
    setLoadingId(id);
    setActionType(status);

    try {
      const response = await axiosinstance.put(
        `athlete/${id}/intrests`,
        { status }
      );

      if (response?.status === 200) {
        SuccessToast(response?.data?.message);
        refetch()
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message);
    } finally {
      setLoadingId(null);
      setActionType("");
    }
  };

  return (
    <div className="w-full space-y-5">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 rounded-md py-1 text-[13px] font-medium text-ink-600 transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="flex flex-wrap items-center gap-4">
        <Avatar src={athlete?.basicInfo?.image || Emptyimg} name={athlete?.basicInfo?.name} size="xl" />
        <div>
          <h1 className="text-xl font-semibold text-ink">{athlete?.basicInfo?.name || "N/A"}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {(Array.isArray(athlete?.basicInfo?.status)
              ? athlete?.basicInfo?.status
              : [athlete?.basicInfo?.status]
            ).map((status, i) => (
              <Badge key={i} tone="info">
                {status?.toUpperCase() || "N/A"}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total requests", value: athlete?.intrestStats?.total || 0 },
          { label: "Pending", value: athlete?.intrestStats?.pending || 0 },
          { label: "Updates", value: athlete?.intrestStats?.updated || 0 },
        ].map((item) => (
          <div key={item.label} className="card p-4">
            <p className="text-[13px] text-ink-500">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse" role="status" aria-label="Loading change requests">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-ink-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-ink-100" />
                  <div className="h-3 w-1/4 rounded bg-ink-100" />
                </div>
              </div>
              <div className="mt-4 h-12 rounded-lg bg-ink-100" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="card">
          <EmptyState title="Couldn't load change requests">Check your connection and try again.</EmptyState>
        </div>
      ) : data?.length === 0 ? (
        <div className="card">
          <EmptyState icon={MessageSquare} title="No change requests">
            Change requests from users for this athlete will appear here.
          </EmptyState>
        </div>
      ) : (
        <Section title="Change requests" bodyClassName="divide-y divide-ink-900/10 !p-0">
          {data.map((req) => (
            <div key={req._id || req.user?.id} className="space-y-3 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={req?.user?.profilePicture} name={req?.user?.name} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink">{req?.user?.name}</span>
                      <StatusBadge status={req?.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-ink-500">Requested on {formatDate(req.createdAt)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {req?.status?.toLowerCase() === "pending" && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={loadingId === req?._id}
                        loading={loadingId === req?._id && actionType === "updated"}
                        onClick={() => handleStatusUpdate(req?._id, "updated")}
                      >
                        {loadingId === req?._id && actionType === "updated" ? "Updating" : "Update"}
                      </Button>

                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={loadingId === req?._id}
                        loading={loadingId === req?._id && actionType === "declined"}
                        onClick={() => handleStatusUpdate(req?._id, "declined")}
                      >
                        {loadingId === req?._id && actionType === "declined" ? "Declining" : "Decline"}
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-[13px] text-ink-500">
                <Mail className="h-4 w-4" />
                <span>{req?.user?.email}</span>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-ink-900/[0.12] bg-white/50 p-3 text-sm leading-relaxed text-ink-700">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                <span className="whitespace-pre-wrap break-words">{req?.description}</span>
              </div>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

const StatusBadge = ({ status }) => {
  const s = status?.toLowerCase();
  const tone = s === "pending" ? "warn" : s === "declined" ? "danger" : s === "updated" ? "success" : "neutral";
  return <Badge tone={tone}>{status?.toUpperCase()}</Badge>;
};
