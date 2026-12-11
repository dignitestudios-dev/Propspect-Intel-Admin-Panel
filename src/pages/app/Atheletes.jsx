import { useState } from "react";
import { ChevronDown, Search, Eye, Trash2, Upload, Plus, Download, Pencil, Trophy } from "lucide-react";
import { useNavigate } from "react-router";
import AddAthleteModal from "../../components/athlete/AddAthleteModal";
import AthleteAiModal from "../../components/athlete/AthleteAiModal";
import DeleteModal from "../../components/global/DeleteModal";
import useDebounce, { useAppDispatch } from "../../lib/store/hook";
import {
  setAthleteId,
  setFormData,
  setMode,
} from "../../lib/store/feature/athleteFormSlice";
import { getAthelete, getAtheleteCount } from "../../lib/query/queryFn";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { calculateAge, formatAthleteForCSV } from "../../lib/helpers";
import TableSkeleton from "../../components/global/TableSkeleton";
import Pagination from "../../components/global/Pagination";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import StatsSkeleton from "../../components/global/StatsSkeleton";
import { Emptyimg } from "../../assets/export";
import Section, { PageHeader } from "../../ui/Section";
import Badge from "../../ui/Badge";
import Avatar from "../../ui/Avatar";
import Button from "../../ui/Button";
import EmptyState from "../../ui/EmptyState";
import Segmented from "../../ui/Segmented";
import { TABLE, THEAD, TH, TR, TD } from "../../ui/table";
import Highlight from "../../ui/Highlight";
const POSITIONS = [
  "Quarterback",
  "Running Back",
  "Wide Receiver",
  "Tight End",
  "Offensive Line",
  "Defensive Line",
  "Linebacker",
  "Defensive Back",
  "Athlete",
  "Specialist",
];
const NO_FILTERS = { gradYear: "", positions: [], minAge: "", maxAge: "", hasRequests: "" };
const FIELD =
  "mt-1.5 h-9 w-full rounded-lg border border-ink-900/[0.12] bg-white/80 px-2.5 text-[13px] text-ink focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20";
export default function Atheletes() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const [isAddAthlete, setIsAddAthlete] = useState(false);
  const [aiModal, setAiModal] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [tabs, setTabs] = useState("All");
  const debouncedSearch = useDebounce(search, 500);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [csvLoading, setCsvLoading] = useState(false);
  const [csvExportLoading, setCsvExportLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  // `draft` is what the filter panel shows; `filters` is what has been applied to the table.
  const [draft, setDraft] = useState(NO_FILTERS);
  const [filters, setFilters] = useState(NO_FILTERS);
  const filterCount = [filters.gradYear, filters.positions.length, filters.minAge || filters.maxAge, filters.hasRequests].filter(Boolean).length;
  const [uploaded, setUploaded] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["athelete", page, debouncedSearch, tabs, filters],
    queryFn: () =>
      getAthelete({
        page,
        search: debouncedSearch,
        active: tabs === "Active" ? true : tabs === "Archived" ? false : "all",
        ...filters,
      }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  const {
    data: atheleteCount,
    isLoading: atheleteCountLoading,
    isError: atheleteCountisError,
    refetch: countrefetch,
  } = useQuery({
    queryKey: ["atheleteCount"],
    queryFn: () => getAtheleteCount(),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data?.pagination?.totalPages) {
      setPage(newPage);
    }
  };

  const setField = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));
  const togglePosition = (p) =>
    setField("positions", draft.positions.includes(p) ? draft.positions.filter((x) => x !== p) : [...draft.positions, p]);
  const handleApplyFilter = () => {
    const { minAge, maxAge } = draft;
    if (minAge && maxAge && Number(minAge) > Number(maxAge)) {
      ErrorToast("Minimum age can't be more than maximum age");
      return;
    }
    setFilters(draft);
    setPage(1);
    setSelectedIds([]);
    setFilterOpen(false);
  };
  const handleResetFilter = () => {
    setDraft(NO_FILTERS);
    setFilters(NO_FILTERS);
    setPage(1);
    setSelectedIds([]);
  };
  const handleTabChange = (tab) => {
    setTabs(tab);

    queryClient.invalidateQueries({
      queryKey: ["athelete"],
    });
  };
  const handleBulkArchive = async () => {
    if (selectedIds.length === 0) {
      ErrorToast("Please select athlete");
      return;
    }
    setArchiveLoading(true);
    try {
      const response = await axiosinstance.post("/athlete/update/bulk/status", {
        ids: selectedIds,
        isActive: false,
      });
      if (response?.status === 200 || response?.status === 201) {
        SuccessToast(response?.data?.message);
        setSelectedIds([]);
        refetch();
        countrefetch();
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message);
    } finally {
      setArchiveLoading(false);
    }
  };
  const handleUnBulkArchive = async () => {
    if (selectedIds.length === 0) {
      ErrorToast("Please select athlete");
      return;
    }
    setArchiveLoading(true);
    try {
      const response = await axiosinstance.post("/athlete/update/bulk/status", {
        ids: selectedIds,
        isActive: true,
      });
      if (response?.status === 200 || response?.status === 201) {
        SuccessToast(response?.data?.message);
        setSelectedIds([]);
        refetch();
        countrefetch();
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
      const response = await axiosinstance.delete(`/athlete/${selectedId}`);
      if (response.status === 200 || response.status === 201) {
        SuccessToast(response?.data?.message);
        setIsDelete(false);
        refetch();
        countrefetch();
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message);
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const handleSingleDownload = (athlete) => {
    const formattedData = formatAthleteForCSV(athlete);

    const headers = Object.keys(formattedData);
    const values = Object.values(formattedData);

    const csv = [
      headers.join(","),
      values.map((v) => `"${v ?? ""}"`).join(","),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${formattedData.Name || "athlete"}.csv`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  const handleUploadCSV = async (file) => {
    if (!file) return;

    setCsvLoading(true);
    setUploaded(false);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axiosinstance.post("/athlete/import", formData);

      if (response.status === 200 || response.status === 201) {
        SuccessToast(response.data.message || "CSV uploaded successfully");
        setUploaded(true);
        refetch();
        countrefetch();
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message || "Upload failed");
    } finally {
      setCsvLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    setTemplateLoading(true);
    try {
      const response = await axiosinstance.get("/athlete/template/csv", {
        responseType: "blob",
      });

      if (response.status === 200) {
        const blob = new Blob([response.data], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "athlete_template.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();

        window.URL.revokeObjectURL(url);

        SuccessToast("Template downloaded");
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message || "Download failed");
    } finally {
      setTemplateLoading(false);
    }
  };

  const handleCSVExport = async () => {
    setCsvExportLoading(true);
    try {
      const response = await axiosinstance.post("/athlete/export/csv", {
        athletes: selectedIds,
        ...(tabs === "Active" && { isActive: true }),
        ...(tabs === "Archived" && { isActive: false }),
      });
      if (response.status === 200) {
        const blob = new Blob([response.data], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "athlete_templates.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();

        window.URL.revokeObjectURL(url);

        SuccessToast("Template downloaded");
        setSelectedIds([]);
        refetch();
        countrefetch();
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message);
    } finally {
      setCsvExportLoading(false);
    }
  };

  const iconBtn = "h-8 w-8 inline-flex items-center justify-center rounded-md text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink";
  const allChecked = !!data?.data?.length && selectedIds.length === data?.data?.length;

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Athlete management"
        description="Add, import, export and archive athlete profiles."
        actions={
          <>
            <label
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-ink-900/[0.12] bg-white/70 px-3.5 text-[13px] font-medium text-ink shadow-card transition-colors hover:bg-white ${csvLoading ? "pointer-events-none opacity-60" : ""}`}
            >
              <Upload className="h-4 w-4" />
              <span>{csvLoading ? "Uploading..." : uploaded ? "Uploaded" : "Upload CSV"}</span>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  handleUploadCSV(file);
                  e.target.value = null;
                }}
              />
            </label>

            <Button variant="secondary" onClick={handleDownloadTemplate} disabled={templateLoading}>
              <Download className="h-4 w-4" />
              {templateLoading ? "Downloading..." : "Template"}
            </Button>

            <Button variant="secondary" onClick={handleCSVExport} disabled={csvExportLoading}>
              <Download className="h-4 w-4" />
              {csvExportLoading ? "Exporting..." : selectedIds.length ? `Export ${selectedIds.length} CSV` : "Export CSV"}
            </Button>

            <Button variant="primary" onClick={() => setIsAddAthlete(true)}>
              <Plus className="h-4 w-4" />
              Add athlete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {atheleteCountLoading ? (
          <StatsSkeleton count={3} />
        ) : atheleteCountisError ? (
          <div className="card col-span-3 p-4 text-center text-sm text-red-600">Couldn&apos;t load athlete statistics.</div>
        ) : (
          [
            { label: "Total athletes", value: atheleteCount?.totalAthlete },
            { label: "Active athletes", value: atheleteCount?.activeAthlete },
            { label: "Pending requests", value: atheleteCount?.intrestPending },
          ].map((item, i) => (
            <div key={i} className="card p-4">
              <p className="text-[13px] text-ink-500">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{item.value ?? 0}</p>
            </div>
          ))
        )}
      </div>

      <Section title="All athletes" flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 px-4 py-3">
          <Segmented
            label="Athlete status"
            value={tabs}
            onChange={handleTabChange}
            options={[
              { value: "All", label: "All" },
              { value: "Active", label: "Active" },
              { value: "Archived", label: "Archived" },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <>
                <span className="text-[13px] text-ink-500">{selectedIds.length} selected</span>
                {tabs === "Archived" ? (
                  <Button variant="secondary" size="sm" onClick={handleUnBulkArchive} disabled={archiveLoading}>
                    {archiveLoading ? "Unarchiving..." : "Unarchive"}
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" onClick={handleBulkArchive} disabled={archiveLoading}>
                    {archiveLoading ? "Archiving..." : "Archive"}
                  </Button>
                )}
              </>
            )}

            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFilterOpen(!filterOpen)}
                aria-expanded={filterOpen}
              >
                Filter{filterCount ? ` · ${filterCount}` : ""}
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>

              {filterOpen && (
                <div className="glass-menu absolute right-0 z-50 mt-2 max-h-[70vh] w-72 space-y-4 overflow-y-auto p-4">
                  <fieldset>
                    <legend className="text-[13px] font-medium text-ink-700">Position</legend>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {POSITIONS.map((p) => {
                        const on = draft.positions.includes(p);
                        return (
                          <button
                            key={p}
                            type="button"
                            aria-pressed={on}
                            onClick={() => togglePosition(p)}
                            className={`h-7 rounded-full border px-2.5 text-xs font-medium transition-colors ${on ? "border-signal bg-signal/10 text-signal" : "border-ink-900/[0.12] bg-white/80 text-ink-600 hover:bg-white"}`}
                          >
                            {p}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="text-[13px] font-medium text-ink-700">Age</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        ["minAge", "From"],
                        ["maxAge", "To"],
                      ].map(([key, label]) => (
                        <input
                          key={key}
                          type="number"
                          min="1"
                          max="99"
                          placeholder={label}
                          aria-label={`Age ${label.toLowerCase()}`}
                          value={draft[key]}
                          onChange={(e) => setField(key, e.target.value.replace(/\D/g, "").slice(0, 2))}
                          className={FIELD}
                        />
                      ))}
                    </div>
                  </fieldset>

                  <label className="block text-[13px] font-medium text-ink-700">
                    Requests
                    <select value={draft.hasRequests} onChange={(e) => setField("hasRequests", e.target.value)} className={FIELD}>
                      <option value="">All</option>
                      <option value="true">With requests</option>
                      <option value="false">Without requests</option>
                    </select>
                  </label>

                  <label className="block text-[13px] font-medium text-ink-700">
                    Grad year
                    <select value={draft.gradYear} onChange={(e) => setField("gradYear", e.target.value)} className={FIELD}>
                      <option value="">All</option>
                      {Array.from({ length: 5 }, (_, i) => (
                        <option key={i} value={(2027 + i).toString()}>
                          {2027 + i}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="flex justify-between gap-2 pt-1">
                    <Button variant="secondary" size="sm" onClick={handleResetFilter}>
                      Reset
                    </Button>
                    <Button variant="primary" size="sm" onClick={handleApplyFilter}>
                      Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={search}
                placeholder="Search athletes"
                aria-label="Search athletes"
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 w-48 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th className={`${TH} w-10`}>
                  <input
                    type="checkbox"
                    aria-label="Select all athletes"
                    checked={allChecked}
                    disabled={isLoading || !data?.data?.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(data?.data?.map((a) => a._id) ?? []);
                      } else {
                        setSelectedIds([]);
                      }
                    }}
                    className="h-4 w-4 rounded border-ink-300 accent-signal"
                  />
                </th>
                <th className={TH}>Athlete</th>
                <th className={TH}>Position</th>
                <th className={TH}>Age</th>
                <th className={TH}>Requests</th>
                <th className={TH}>Status</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <TableSkeleton rows={6} columns={7} />
              ) : isError ? (
                <tr>
                  <td colSpan="7">
                    <EmptyState title="Couldn't load athletes">Check your connection and refresh the page.</EmptyState>
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <EmptyState icon={Trophy} title="No athletes found">
                      {search || filterCount ? "Try a different search or clear the filter." : "Add an athlete to get started."}
                    </EmptyState>
                  </td>
                </tr>
              ) : (
                data?.data?.map((athlete, i) => (
                  <tr key={i} className={TR}>
                    <td className={TD}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${athlete?.basicInfo?.name || "athlete"}`}
                        checked={selectedIds.includes(athlete._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds((prev) => [...prev, athlete._id]);
                          } else {
                            setSelectedIds((prev) => prev.filter((id) => id !== athlete._id));
                          }
                        }}
                        className="h-4 w-4 rounded border-ink-300 accent-signal"
                      />
                    </td>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <Avatar src={athlete?.basicInfo?.image || Emptyimg} name={athlete?.basicInfo?.name} size="sm" />
                        <span className="block max-w-[170px] truncate font-medium text-ink">
                          <Highlight text={athlete?.basicInfo?.name || "N/A"} query={debouncedSearch} />
                        </span>
                      </div>
                    </td>

                    <td className={TD}>{athlete?.basicInfo?.position || "N/A"}</td>
                    <td className={`${TD} tabular-nums`}>{calculateAge(athlete?.basicInfo?.dob)}</td>
                    <td className={`${TD} tabular-nums`}>{athlete?.basicInfo?.intrestCount || 0}</td>

                    <td className={TD}>
                      <Badge tone={athlete?.isActive ? "success" : "warn"}>
                        {athlete?.isActive ? "Active" : "Archived"}
                      </Badge>
                    </td>

                    <td className={TD}>
                      <div className="flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          title="View"
                          aria-label={`View ${athlete?.basicInfo?.name || "athlete"}`}
                          className={iconBtn}
                          onClick={() => {
                            navigate(`/app/athlete-details/${athlete._id}`, {
                              state: { atheleteCount },
                            });
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Download CSV"
                          aria-label={`Download ${athlete?.basicInfo?.name || "athlete"} as CSV`}
                          className={iconBtn}
                          onClick={() => handleSingleDownload(athlete)}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          aria-label={`Edit ${athlete?.basicInfo?.name || "athlete"}`}
                          className={iconBtn}
                          onClick={() => {
                            dispatch(setFormData(athlete));
                            dispatch(setMode("edit"));
                            dispatch(setAthleteId(athlete._id));

                            navigate(`/app/athleteform/${athlete._id}`);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          aria-label={`Delete ${athlete?.basicInfo?.name || "athlete"}`}
                          className={`${iconBtn} hover:!bg-red-50 hover:!text-red-600`}
                          onClick={() => {
                            setSelectedId(athlete?._id);

                            setIsDelete(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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

      {isAddAthlete && (
        <AddAthleteModal
          onClick={() => setIsAddAthlete(false)}
          handleAiModal={() => {
            setIsAddAthlete(false);
            setAiModal(true);
          }}
        />
      )}
      {aiModal && <AthleteAiModal onClick={() => setAiModal(false)} />}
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
