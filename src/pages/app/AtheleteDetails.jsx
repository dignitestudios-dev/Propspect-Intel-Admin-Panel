import React, { useState } from "react";
import { ArrowLeft, Download, Pencil, Trash2, Archive, ArchiveRestore, Users, User, Heart, TrendingUp, Phone, MapPin, Calendar, Mail } from "lucide-react";
import Section from "../../ui/Section";
import Badge from "../../ui/Badge";
import Avatar from "../../ui/Avatar";
import Button from "../../ui/Button";
import Segmented from "../../ui/Segmented";
import Overview from "../../components/athletedetails/Overview";
import Athlete from "../../components/athletedetails/Athlete";
import Stats from "../../components/athletedetails/Stats";
import Education from "../../components/athletedetails/Education";
import Achievements from "../../components/athletedetails/Achievements";
import Media from "../../components/athletedetails/Media";
import { useLocation, useNavigate, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAtheleteById } from "../../lib/query/queryFn";
import {
  calculateAge,
  formatAthleteForCSV,
  formatDate,
  formatPhoneNumber,
} from "../../lib/helpers";
import { useAppDispatch } from "../../lib/store/hook";
import {
  setAthleteId,
  setFormData,
  setMode,
} from "../../lib/store/feature/athleteFormSlice";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import DeleteModal from "../../components/global/DeleteModal";
import DetailPageSkeleton from "../../components/global/DetailPageSkeleton";
import { Emptyimg } from "../../assets/export";
import { listPath } from "../../lib/listParams";
import AthleteEmailLogs from "../../components/app/EmailLogs/AthleteEmailLogs";

export default function AthleteDetails() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const query = useQueryClient();
  const location = useLocation();
  const atheleteCount = location.state?.atheleteCount;
  const [activeTab, setActiveTab] = useState("Overview");
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [showEmailLogs, setShowEmailLogs] = useState(false);
  const navigate = useNavigate();

  const {
    data: athlete,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["atheleteid", id],
    queryFn: () => getAtheleteById(id),
    enabled: !!id,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });

  const handleDownloadCSV = () => {
    if (!athlete) return;

    const data = formatAthleteForCSV(athlete);

    const headers = Object.keys(data);
    const values = Object.values(data);

    const csv = [
      headers.join(","),
      values.map((v) => `"${v ?? ""}"`).join(","),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${athlete.basicInfo?.name}.csv`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  const handleBulkArchive = async () => {
    setArchiveLoading(true);

    try {
      const response = await axiosinstance.post("/athlete/update/bulk/status", {
        ids: [id],
        isActive: !athlete?.isActive,
      });

      if (response?.status === 200 || response?.status === 201) {
        SuccessToast(response?.data?.message);
        query.invalidateQueries({ queryKey: ["atheleteCount"] });
        query.invalidateQueries({ queryKey: ["athelete"] });
        query.invalidateQueries({ queryKey: ["adminstats"] });

        refetch();
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message);
    } finally {
      setArchiveLoading(false);
    }
  };
  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const response = await axiosinstance.delete(`/athlete/${id}`);
      if (response.status === 200 || response.status === 201) {
        SuccessToast(response?.data?.message);
        setIsDelete(false);
        navigate(listPath("/app/athletes"));
        query.invalidateQueries({ queryKey: ["athelete"] });
        query.invalidateQueries({ queryKey: ["atheleteCount"] });
        query.invalidateQueries({ queryKey: ["adminstats"] });
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message);
    } finally {
      setIsDeleteLoading(false);
    }
  };
  const getStatusConfig = (status) => {
    if (typeof status !== "string") {
      return "bg-gray-100 text-gray-600";
    }

    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "contacted":
        return "bg-blue-100 text-blue-700";
      case "approved":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-purple-100 text-purple-700";
    }
  };

  return (
    <div className="w-full space-y-5">
      {isLoading ? (
        <DetailPageSkeleton />
      ) : (
        <>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 rounded-md py-1 text-[13px] font-medium text-ink-600 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <Avatar src={athlete?.basicInfo?.image || Emptyimg} name={athlete?.basicInfo?.name} size="xl" />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1
                    className="max-w-[500px] break-words text-xl font-semibold text-ink"
                    title={athlete?.basicInfo?.name}
                  >
                    {athlete?.basicInfo?.name || "N/A"}
                  </h1>

                  {athlete?.basicInfo?.status?.length > 0 ? (
                    athlete?.basicInfo?.status?.map((tag, idx) => (
                      <Badge key={idx} tone="info" dot={false}>
                        {tag.toUpperCase()}
                      </Badge>
                    ))
                  ) : (
                    <Badge tone="neutral" dot={false}>N/A</Badge>
                  )}
                  <Badge tone={athlete?.isActive ? "success" : "warn"}>
                    {athlete?.isActive ? "Active" : "Archived"}
                  </Badge>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCSV}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-signal-700 hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download CSV
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  navigate(`/app/athlete-interests/${athlete._id}`, {
                    state: { athlete, atheleteCount },
                  })
                }
              >
                <Users className="h-4 w-4" />
                Change Requests ({athlete?.basicInfo?.intrestCount || 0})
              </Button>
              <Button variant="secondary" onClick={() => setShowEmailLogs(true)}>
                <Mail className="h-4 w-4" />
                Email logs
              </Button>
              <Button variant="secondary" onClick={handleBulkArchive} disabled={archiveLoading}>
                {athlete?.isActive ? <Archive className="h-4 w-4" /> : <ArchiveRestore className="h-4 w-4" />}
                {archiveLoading ? "Processing..." : athlete?.isActive ? "Archive" : "Unarchive"}
              </Button>
              <Button variant="danger" onClick={() => setIsDelete(true)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  dispatch(setFormData(athlete));
                  dispatch(setMode("edit"));
                  dispatch(setAthleteId(athlete._id));

                  navigate(`/app/athleteform/${athlete._id}`);
                }}
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { label: "Age", value: calculateAge(athlete?.basicInfo?.dob) },
              { label: "Height", value: `${athlete?.basicInfo?.height}` || "N/A" },
              { label: "Weight", value: `${athlete?.basicInfo?.weight} lbs` || "N/A" },
              { label: "Position", value: athlete?.basicInfo?.position || "N/A" },
            ]?.map((item) => (
              <div key={item.label} className="card p-4">
                <p className="text-[13px] text-ink-500">{item.label}</p>
                <p className="mt-2 truncate text-2xl font-semibold tabular-nums text-ink">{item.value}</p>
              </div>
            ))}
          </div>

          <Section title="Basic information">
            <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2 lg:grid-cols-3">
              <Info label="Phone" value={`${formatPhoneNumber(athlete?.basicInfo?.phone) || "N/A"}`} />
              <Info label="Hometown" value={athlete?.basicInfo?.hometown || "N/A"} />
              <Info label="State" value={athlete?.basicInfo?.state || "N/A"} />
              <Info label="Date of Birth" value={formatDate(athlete?.basicInfo?.dob) || "N/A"} />
            </div>
          </Section>

          <Segmented
            label="Athlete sections"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: "Overview", label: "Overview" },
              { value: "Family", label: "Family" },
              { value: "Athlete", label: "Athlete" },
            ]}
          />

          <div className="min-h-[300px]">
            {activeTab === "Family" && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <FamilyCard title="Parents" icon={<Heart className="h-4 w-4 text-red-500" />}>
                  <div className="space-y-2">
                    <DataRow label="Mother" value={athlete?.family?.motherName || "N/A"} />
                    <DataRow label="Occupation" value={athlete.family.motherOccupation || "N/A"} />
                    <DataRow
                      label="Contact"
                      value={`${athlete?.family?.motherContact ? `+1 ${formatPhoneNumber(athlete?.family?.motherContact)}` : "N/A"}`}
                    />
                    <DataRow label="DOB" value={formatDate(athlete?.family?.motherDob) || "N/A"} />
                    <div className="space-y-2 border-t border-ink-900/10 pt-3">
                      <DataRow label="Father" value={athlete?.family?.fatherName || "N/A"} />
                      <DataRow label="Occupation" value={athlete?.family?.fatherOccupation || "N/A"} />
                      <DataRow
                        label="Contact"
                        value={`${athlete?.family?.fatherContact ? `+1 ${formatPhoneNumber(athlete?.family?.fatherContact)}` : "N/A"}`}
                      />
                      <DataRow label="DOB" value={formatDate(athlete?.family?.fatherDob) || "N/A"} />
                    </div>
                  </div>
                </FamilyCard>

                <FamilyCard title="Siblings" icon={<User className="h-4 w-4 text-emerald-600" />}>
                  <div className="space-y-3">
                    {athlete?.family?.siblings.length === 0 ? (
                      <p className="text-sm text-ink-500">No siblings information available</p>
                    ) : (
                      athlete?.family?.siblings?.map((sibling) => (
                        <div key={sibling.id} className="border-b border-ink-900/10 pb-2 last:border-0">
                          <DataRow label="Name" value={sibling.name || "N/A"} />
                          <DataRow label="Relation" value={sibling.type || "N/A"} />
                          <DataRow label="DOB" value={formatDate(sibling.dob) || "N/A"} />
                        </div>
                      ))
                    )}
                  </div>
                </FamilyCard>

                <FamilyCard title="Key influences" icon={<TrendingUp className="h-4 w-4 text-signal" />}>
                  <p className="text-sm leading-relaxed text-ink-700">{athlete?.family?.keyInfluences || "N/A"}</p>
                </FamilyCard>
              </div>
            )}

            {activeTab === "Overview" && <Overview athlete={athlete?.overview} />}

            {activeTab === "Athlete" && <Athlete athlete={athlete?.athlete} />}
            {activeTab === "Stats" && <Stats athlete={athlete?.stats} />}
            {activeTab === "Education" && <Education athlete={athlete?.education} />}
            {activeTab === "Achievements" && <Achievements athlete={athlete?.achievements} />}
            {activeTab === "Media" && <Media athlete={athlete?.media} />}
          </div>
        </>
      )}

      <AthleteEmailLogs key={id} athleteId={id} open={showEmailLogs} onClose={() => setShowEmailLogs(false)} />

      {isDelete && (
        <DeleteModal
          loading={isDeleteLoading}
          isOpen={isDelete}
          onClick={() => {
            setIsDelete(false);
          }}
          onNext={handleDelete}
          message={"This athlete will be permanently deleted."}
          title={"Delete athlete?"}
        />
      )}
    </div>
  );
}

const Info = ({ label, value }) => {
  const icons = { Phone, Hometown: MapPin, State: MapPin, "Date of Birth": Calendar };
  const IconComponent = icons[label];

  return (
    <div className="rounded-xl border border-ink-900/[0.12] bg-white/50 p-4">
      <div className="flex items-center gap-1.5">
        {IconComponent && <IconComponent className="h-3.5 w-3.5 text-ink-400" />}
        <p className="text-xs text-ink-500">{label}</p>
      </div>
      <p className="mt-1 font-medium text-ink">{value}</p>
    </div>
  );
};

const FamilyCard = ({ title, icon, children }) => (
  <div className="card min-h-[200px] p-5">
    <div className="mb-4 flex items-center gap-2">
      {icon}
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
    </div>
    {children}
  </div>
);

const DataRow = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3 py-0.5 text-sm">
    <span className="w-1/3 text-ink-500">{label}</span>
    <span className="w-2/3 break-words text-right font-medium text-ink">{value}</span>
  </div>
);
