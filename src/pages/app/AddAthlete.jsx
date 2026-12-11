import React, { useEffect, useRef, useState } from "react";
import { useStore } from "react-redux";
import { ArrowLeft, Check, Save } from "lucide-react";
import Button from "../../ui/Button";
import BasicInfo from "../../components/athlete/BasicInfo";
import Family from "../../components/athlete/Family";
import Athlete from "../../components/athlete/Athlete";
import Overview from "../../components/athlete/Overview";
import Stats from "../../components/athlete/Stats";
import Education from "../../components/athlete/Education";
import Achievements from "../../components/athlete/Achievements";
import Media from "../../components/athlete/Media";
import SuccessModal from "../../components/global/SuccessModal";
import { useAppDispatch, useAppSelector } from "../../lib/store/hook";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import { useNavigate, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAtheleteById } from "../../lib/query/queryFn";
import { setAthleteId, setFormData, setMode } from "../../lib/store/feature/athleteFormSlice";
import { listPath } from "../../lib/listParams";

const TABS = [
  "Basic Info",
  "Family",
  "Athlete",
  "Overview",
  // "Stats",
  // "Education",
  // "Achievements",
  // "Media",
];

export default function AthleteFormManager() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("Basic Info");
  const [athleteCreated, setAthleteCreated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitCurrentForm, setSubmitCurrentForm] = useState(() => () => { });
  const formData = useAppSelector((s) => s.athleteForm.formData);

  const mode = useAppSelector((s) => s.athleteForm.mode);
  const atheletId = useAppSelector((s) => s.athleteForm.athleteId);
  const [successType, setSuccessType] = useState("");
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const store = useStore();
  const saveAfterSubmit = useRef(false);

  console.log(id, "id")
  const isEdit = !!id;

  const { data } = useQuery({
    queryKey: ["athlete", id],
    queryFn: () => getAtheleteById(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (data) {
      dispatch(setMode("edit"));
      dispatch(setFormData(data));
    }
  }, [data]);
  const handleNext = () => {
    // "Save changes" from any step: the current step has just validated, so save instead of moving on.
    if (saveAfterSubmit.current) {
      saveAfterSubmit.current = false;
      handleCreate();
      return;
    }
    const currentIndex = TABS.indexOf(activeTab);
    if (currentIndex < TABS.length - 1) {
      setActiveTab(TABS[currentIndex + 1]);
    } else {
      setAthleteCreated(true);
    }
  };

  const handlePrevious = () => {
    const currentIndex = TABS.indexOf(activeTab);
    if (currentIndex > 0) {
      setActiveTab(TABS[currentIndex - 1]);
    }
  };
  const handleSaveNow = () => {
    saveAfterSubmit.current = true;
    Promise.resolve(submitCurrentForm()).finally(() => {
      saveAfterSubmit.current = false;
    });
  };

  const handleCreate = async (overviewValues) => {
    const fd = new FormData();
    // Read the store directly: the step that just submitted has updated it but this closure may be stale.
    const formData = store.getState().athleteForm.formData;
    overviewValues = overviewValues || formData.overview || {};

    try {
      setLoading(true);

      Object.entries(formData.basicInfo).forEach(([key, value]) => {
        if (key === "image") return;

        if (key === "committedCollege") {
          if (typeof value === "object" && value?.id) {
            fd.append(`basicInfo[${key}]`, value.id);
          } else if (typeof value === "string" && value.trim() !== "") {
            fd.append(`basicInfo[${key}]`, value);
          }
          // Skip if empty string or invalid
        } else if (key === "status") {
          if (Array.isArray(value) && value.length > 0) {
            value.forEach((item, i) => {
              fd.append(`basicInfo[${key}][${i}]`, item);
            });
          }
          // Skip if empty array
        } else if (Array.isArray(value)) {
          if (value.length === 0) {
            // Send empty array explicitly to backend
            fd.append(`basicInfo[${key}][]`, "");
          } else {
            value.forEach((item, i) => {
              fd.append(`basicInfo[${key}][${i}]`, item);
            });
          }
        } else {
          fd.append(`basicInfo[${key}]`, value ?? "");
        }
      });

      if (formData.basicInfo.image instanceof File) {
        fd.append("basicInfo[image]", formData.basicInfo.image);
      }

      Object.entries(formData.family).forEach(([key, value]) => {
        if (key !== "siblings") {
          fd.append(`family[${key}]`, value ?? "");
        }
      });

      formData.family.siblings?.forEach((sib, i) => {
        Object.entries(sib).forEach(([k, v]) => {
          fd.append(`family[siblings][${i}][${k}]`, v ?? "");
        });
      });

      Object.entries(formData.athlete).forEach(([key, value]) => {
        fd.append(`athlete[${key}]`, value ?? "");
      });

      overviewValues.strengths?.forEach((item, i) => {
        fd.append(`overview[strengths][${i}]`, item);
      });

      overviewValues.weaknesses?.forEach((item, i) => {
        fd.append(`overview[weaknesses][${i}]`, item);
      });

      // Object.entries(formData.stats).forEach(([key, value]) => {
      //   fd.append(`stats[${key}]`, value ?? "");
      // });

      // formData.education?.forEach((edu, i) => {
      //   Object.entries(edu).forEach(([k, v]) => {
      //     fd.append(`education[${i}][${k}]`, v ?? "");
      //   });
      // });

      // formData.achievements?.forEach((ach, i) => {
      //   Object.entries(ach).forEach(([k, v]) => {
      //     fd.append(`achievements[${i}][${k}]`, v ?? "");
      //   });
      // });
      // (formData.media || []).forEach((file) => {
      //   if (file.file instanceof File) {
      //     fd.append("media", file.file);
      //   }
      // });

      // formData.mediaToDeleted.forEach((url) => {
      //   fd.append("mediaToDelete[]", url);
      // });

      if (mode === "edit") {
        const response = await axiosinstance.put(`/athlete/${id || atheletId}`, fd);
        if (response.status === 200 || response.status === 201) {
          SuccessToast(
            response?.data?.message || "Athlete created successfully",
          );
          setAthleteCreated(true);
          setSuccessType("Update");
        }
      } else {
        const response = await axiosinstance.post("/athlete", fd);
        if (response.status === 200 || response.status === 201) {
          SuccessToast(
            response?.data?.message || "Athlete created successfully",
          );
          setAthleteCreated(true);
          setSuccessType("Created");
        }
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message || "Failed to create athlete");
    } finally {
      setLoading(false);
    }
  };

  const renderCurrentForm = () => {
    switch (activeTab) {
      case "Basic Info":
        return (
          <BasicInfo onNext={handleNext} setSubmit={setSubmitCurrentForm} />
        );
      case "Family":
        return <Family onNext={handleNext} setSubmit={setSubmitCurrentForm} />;
      case "Athlete":
        return <Athlete onNext={handleNext} setSubmit={setSubmitCurrentForm} />;
      case "Overview":
        return (
          <Overview onNext={handleCreate} setSubmit={setSubmitCurrentForm} />
        );
      // case "Stats":
      //   return <Stats onNext={handleNext} setSubmit={setSubmitCurrentForm} />;
      // case "Education":
      //   return <Education onNext={handleCreate} setSubmit={setSubmitCurrentForm} />;
      // case "Achievements":
      //   return <Achievements onNext={handleNext} setSubmit={setSubmitCurrentForm} />;
      // case "Media":
      //   return <Media onNext={handleCreate} setSubmit={setSubmitCurrentForm} />;
      default:
        return <BasicInfo />;
    }
  };

  return (
    <div className="w-full space-y-5">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-2 inline-flex items-center gap-1.5 rounded-md py-1 text-[13px] font-medium text-ink-600 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h1 className="text-xl font-semibold text-ink">{mode === "edit" ? "Edit athlete" : "Add athlete"}</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">
          Create a comprehensive athlete profile with all relevant information.
        </p>
      </div>

      <ol className="card flex items-center gap-1 overflow-x-auto p-2" aria-label="Form steps">
        {TABS.map((tab, index) => {
          const current = activeTab === tab;
          const done = TABS.indexOf(activeTab) > index;
          return (
            <li key={tab} className="flex flex-1 items-center">
              <button
                type="button"
                onClick={() => setActiveTab(tab)}
                aria-current={current ? "step" : undefined}
                className={`flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-[13px] font-medium transition-colors ${
                  current ? "bg-white text-ink shadow-card" : "text-ink-500 hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                    current ? "bg-signal text-white" : done ? "bg-emerald-500 text-white" : "bg-ink-100 text-ink-500"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : index + 1}
                </span>
                {tab}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="card min-h-[500px] p-4 sm:p-6">{renderCurrentForm()}</div>

      <div className="sticky bottom-0 z-30 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t border-white/70 bg-white/70 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Cancel
        </Button>

        <Button variant="secondary" disabled={activeTab === "Basic Info"} onClick={handlePrevious}>
          Previous
        </Button>

        {mode === "edit" && activeTab !== "Overview" && (
          <Button variant="primary" disabled={loading} loading={loading} onClick={handleSaveNow}>
            <Save className="h-4 w-4" />
            Save changes
          </Button>
        )}

        <Button variant="dark" disabled={loading} loading={loading} type="submit" onClick={submitCurrentForm}>
          {loading
            ? mode === "edit"
              ? "Updating..."
              : "Creating..."
            : activeTab === "Overview"
              ? mode === "edit"
                ? "Update athlete"
                : "Create athlete"
              : "Next"}
        </Button>
      </div>

      {athleteCreated && (
        <SuccessModal
          onClick={() => {
            setAthleteCreated(false);
            queryClient.invalidateQueries({ queryKey: ["athelete"] });
            queryClient.invalidateQueries({ queryKey: ["atheleteid"] });
            navigate(listPath("/app/athletes"));
          }}
          title={`Athlete ${successType}`}
          message={`Athlete profile has been ${successType}.`}
        />
      )}
    </div>
  );
}
