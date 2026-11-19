import { FiEdit2 } from "react-icons/fi";
import useDebounce, { useAppDispatch, useAppSelector } from "../../lib/store/hook";
import { useFormik } from "formik";
import { updateSection } from "../../lib/store/feature/athleteFormSlice";
import { useEffect, useRef, useState } from "react";
import { BasicInfoSchema } from "../../schema/athleteFormSchema/athleteSchema";
import { InputField } from "./InputField";
import { Selector } from "./Selector";
import citiesData from "../../static/us";
import { getSchool } from "../../lib/query/queryFn";
import { useQuery } from "@tanstack/react-query";
import Pagination from "../global/Pagination";
import { ChevronDown, Search, Check } from "lucide-react";
import { MultiSelector } from "./MultiSelect";
import { Emptyimg, Flagus } from "../../assets/export";

export default function BasicInfo({ setSubmit, onNext }) {
  const basicInfo = useAppSelector((s) => s.athleteForm.formData.basicInfo);

  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const collegeRef = useRef(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading } = useQuery({
    queryKey: ["school", page, debouncedSearch],
    queryFn: () => getSchool({ page, search: debouncedSearch }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  const initialSelectedSchool =
    basicInfo?.committedCollege && data?.data
      ? data.data.find((s) => s._id === basicInfo.committedCollege)
      : null;

  const [selectedSchool, setSelectedSchool] = useState(
    initialSelectedSchool
      ? {
        id: initialSelectedSchool._id,
        name: initialSelectedSchool.name,
        logo: initialSelectedSchool.logo,
      }
      : null,
  );
  const SchoolId = selectedSchool?.id || "";

  useEffect(() => {
    if (!isOpen) return undefined;
    const onDown = (e) => {
      if (collegeRef.current && !collegeRef.current.contains(e.target)) setIsOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const positions = [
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

  const statuses = [
    "Medical Concern",
    "Academic Concern",
    "Transfer Risk",
    "Off Field Concern",
    "High FB IQ",
    "NIL-Focused Recruitment",
    "Developmental FB IQ",
    "Team Captain",
    "Leader",
    "Top Competitor",
    "Culture Driver",
  ];

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: basicInfo?.name || "",
      dob: basicInfo?.dob
        ? new Date(basicInfo.dob).toISOString().split("T")[0]
        : "",
      position: basicInfo?.position || "",
      height: basicInfo?.height || "",
      weight: basicInfo?.weight || "",
      hometown: basicInfo?.hometown || "",
      state: basicInfo?.state || "",
      // email: basicInfo?.email || "",
      phone: basicInfo?.phone || "",
      committedCollege: basicInfo.committedCollege || "",
      status: basicInfo?.status?.map((s) => s.trim()) || [],
      image: basicInfo?.image || null,
      gradYear: basicInfo?.gradYear || "",
      gpa: basicInfo?.gpa || "",
      schoolName: basicInfo?.schoolName || "",
    },
    validationSchema: BasicInfoSchema,
    onSubmit: (values) => {
      dispatch(updateSection({ section: "basicInfo", data: values }));
      onNext();
    },
  });

  useEffect(() => {
    setSubmit(() => formik.submitForm);
  }, [formik.submitForm]);

  const cityStateMap = [];

  Object.entries(citiesData).forEach(([state, cities]) => {
    cities.forEach((city) => {
      cityStateMap.push({ city, state });
    });
  });

  const states = Object.keys(citiesData);
  const filteredCities = formik.values.state
    ? citiesData[formik.values.state] || []
    : cityStateMap.map((item) => item.city);

  // useEffect(() => {
  //   if (basicInfo?.committedCollege && data?.data) {
  //     const existingSchool = data.data.find(
  //       (s) => s._id === basicInfo.committedCollege.id,
  //     );

  //     if (existingSchool) {
  //       setSelectedSchool({
  //         id: existingSchool._id,
  //         name: existingSchool.name,
  //         logo: existingSchool.logo,
  //       });

  //       if (formik.values.committedCollege !== existingSchool._id) {
  //         formik.setFieldValue("committedCollege", existingSchool._id);
  //       }
  //     }
  //   }
  // }, [basicInfo, data]);

  useEffect(() => {
    if (basicInfo?.committedCollege) {
      setSelectedSchool({
        id: basicInfo.committedCollege.id,
        name: basicInfo.committedCollege.name,
        logo: basicInfo.committedCollege.logo,
      });
    }
  }, [basicInfo?.committedCollege]);

  return (
    <form onSubmit={formik.handleSubmit} className="min-h-screen font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center gap-1 mb-4">
          <div className="relative">
            <div className="w-24 h-24 bg-white/70 rounded-full flex items-center justify-center text-2xl font-semibold text-ink-400 border border-ink-900/[0.12] shadow-inner overflow-hidden">
              {formik.values.image instanceof File ? (
                <img
                  src={URL.createObjectURL(formik.values.image)}
                  alt="preview"
                  className="w-full h-full object-cover"
                />
              ) : typeof formik.values.image === "string" ? (
                <img
                  src={formik.values.image}
                  alt="preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                "U"
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  formik.setFieldValue("image", e.target.files[0]);
                }
              }}
              className="absolute bottom-0 right-0 w-10 h-10 opacity-0 cursor-pointer"
            />

            <button
              type="button"
              className="absolute bottom-0 right-0 p-1.5 bg-white/70 rounded-full border border-ink-200 text-blue-400 shadow-card"
              onClick={() =>
                document.querySelector('input[type="file"]').click()
              }
            >
              <FiEdit2 size={14} />
            </button>
          </div>
          {/* {formik.touched.image && formik.errors.image && (
            <span className="text-red-600 text-xs text-center mt-1">
              {formik.errors.image}
            </span>
          )} */}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <InputField
            label="Athlete Name"
            maxLength={50}
            name="name"
            formik={formik}
          />
          <InputField
            label="Date of Birth"
            name="dob"
            type="date"
            formik={formik}
          />

          <Selector
            label="Select Position"
            name="position"
            options={positions}
            formik={formik}
          />

          <InputField
            label="Height"
            maxLength={6}
            name="height"
            formik={formik}
          />
          <InputField
            label="Weight (Lbs)"
            maxLength={3}
            name="weight"
            formik={formik}
          />
          <div className="flex flex-col gap-1">
            <div className="bg-white/70 rounded-xl px-4 py-3 border border-ink-900/[0.12]">
              <label className="text-xs text-ink-400">State</label>

              <select
                name="state"
                value={formik.values.state}
                onChange={(e) => {
                  const selectedState = e.target.value;
                  formik.setFieldValue("state", selectedState);
                  // If hometown is set and not in the selected state, reset it
                  if (formik.values.hometown) {
                    const cityInState = citiesData[selectedState]?.includes(
                      formik.values.hometown,
                    );
                    if (!cityInState) {
                      formik.setFieldValue("hometown", "");
                    }
                  }
                }}
                onBlur={formik.handleBlur}
                className="w-full outline-none text-sm bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              >
                <option value="">Select State</option>
                {states.map((state, i) => (
                  <option key={i} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            {formik.touched.state && formik.errors.state && (
              <span className="text-red-600 text-xs">
                {formik.errors.state}
              </span>
            )}
          </div>
          {/* <div className="flex flex-col gap-1">
            <div className="bg-white/70 rounded-xl px-4 py-3 border border-ink-900/[0.12]">
              <label className="text-xs text-ink-400">Hometown</label>

              <select
                name="hometown"
                value={formik.values.hometown}
                onChange={(e) => {
                  const selectedCity = e.target.value;

                  formik.setFieldValue("hometown", selectedCity);

                  const found = cityStateMap.find(
                    (c) => c.city === selectedCity,
                  );

                  if (found) {
                    formik.setFieldValue("state", found.state);
                  }
                }}
                onBlur={formik.handleBlur}
                className="w-full outline-none text-sm bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              >
                <option value="">Select City</option>
                {filteredCities.map((city, i) => (
                  <option key={i} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {formik.touched.hometown && formik.errors.hometown && (
              <span className="text-red-600 text-xs">
                {formik.errors.hometown}
              </span>
            )}
          </div> */}
          {/* <InputField label="Hometown" name="hometown" formik={formik} /> */}
          {/* <InputField label="Contact Email" name="email" type="email" formik={formik} /> */}

          <div className="flex flex-col gap-1">
            <div
              className={`rounded-xl border bg-white/70 px-3.5 py-2.5 shadow-card transition-colors focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20 ${
                formik.touched.phone && formik.errors.phone ? "border-red-500" : "border-ink-900/[0.12]"
              }`}
            >
              <label htmlFor="field-phone" className="block text-xs font-medium text-ink-500">
                Phone
              </label>
              <div className="flex items-center gap-2">
                <img src={Flagus} alt="US flag" className="h-4 w-6 shrink-0 rounded-[2px] object-cover" />
                <span className="shrink-0 whitespace-nowrap text-sm text-ink-500">+1</span>
                <input
                  id="field-phone"
                  name="phone"
                  value={formik.values.phone}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="min-w-0 flex-1 bg-transparent py-0.5 text-sm text-ink outline-none placeholder:text-ink-400 focus-visible:ring-0 focus-visible:ring-offset-0"
                  placeholder="Enter phone number"
                  maxLength={10}
                />
              </div>
            </div>

            {formik.touched.phone && formik.errors.phone && (
              <span className="text-red-600 text-xs">
                {formik.errors.phone}
              </span>
            )}
          </div>
          <InputField
            label="School Name"
            name="schoolName"
            maxLength={150}
            formik={formik}
          />
          <div className="relative" ref={collegeRef}>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-white/70 px-4 py-2.5 text-left shadow-card transition-colors hover:bg-white ${
                isOpen ? "border-signal ring-2 ring-signal/20" : "border-ink-900/[0.12]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                {selectedSchool && (
                  <img
                    src={selectedSchool.logo || Emptyimg}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                )}
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-ink-500">Committed College</span>
                  <span className={`block truncate text-sm ${selectedSchool ? "text-ink" : "text-ink-400"}`}>
                    {selectedSchool ? selectedSchool.name : "Select institution"}
                  </span>
                </span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-ink-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
              <div className="glass-menu absolute left-0 right-0 top-full z-30 mt-2 flex max-h-80 animate-rise-in flex-col overflow-hidden rounded-xl">
                <div className="border-b border-ink-900/10 p-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                    <input
                      type="text"
                      value={search}
                      autoFocus
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search school..."
                      className="h-9 w-full rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-ink-400 focus:border-signal focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                <ul role="listbox" aria-label="Institutions" className="min-h-0 flex-1 overflow-y-auto p-1.5">
                  {isLoading && (
                    <li className="space-y-2 p-2" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex animate-pulse items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-ink-100" />
                          <div className="h-4 w-3/4 rounded bg-ink-100" />
                        </div>
                      ))}
                    </li>
                  )}

                  {!isLoading && data?.data?.length === 0 && (
                    <li className="px-3 py-6 text-center text-[13px] text-ink-500">No institutions found</li>
                  )}

                  {!isLoading &&
                    data?.data?.map((school) => {
                      const chosen = selectedSchool?.id === school._id;
                      return (
                        <li key={school._id} role="option" aria-selected={chosen}>
                          <button
                            type="button"
                            onClick={() => {
                              const college = {
                                id: school._id,
                                name: school.name,
                                logo: school.logo,
                              };

                              setSelectedSchool(college);

                              formik.setFieldValue("committedCollege", college);

                              setIsOpen(false);
                            }}
                            className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-signal/10 ${
                              chosen ? "bg-signal/10" : ""
                            }`}
                          >
                            <img
                              src={school.logo || Emptyimg}
                              alt=""
                              className="h-8 w-8 shrink-0 rounded-full border border-ink-900/[0.12] object-cover"
                            />
                            <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{school.name}</span>
                            {chosen && <Check className="h-4 w-4 shrink-0 text-signal" />}
                          </button>
                        </li>
                      );
                    })}
                </ul>

                {data?.data?.length > 0 && (
                  <div className="border-t border-ink-900/10 px-2 pb-1">
                    <Pagination
                      pagination={data?.pagination || { currentPage: 1, totalPages: 1 }}
                      onPageChange={(p) => setPage(p)}
                    />
                  </div>
                )}
              </div>
            )}

            {formik.touched.committedCollege && formik.errors.committedCollege && (
              <span className="mt-1 block text-xs text-red-600">{formik.errors.committedCollege}</span>
            )}
          </div>
          <div>
            <div className="rounded-xl border border-ink-900/[0.12] bg-white/70 px-3.5 py-2.5 shadow-card transition-colors focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
              <label htmlFor="field-gradYear" className="block text-xs font-medium text-ink-500">
                Grad Year
              </label>
              <select
                id="field-gradYear"
                value={formik.values.gradYear}
                name="gradYear"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full bg-transparent text-sm text-ink outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
              >
                <option value="">Select</option>
                {Array.from({ length: 5 }, (_, i) => (
                  <option key={i} value={(2027 + i).toString()}>
                    {2027 + i}
                  </option>
                ))}
              </select>
            </div>
            {formik.touched.gradYear && formik.errors.gradYear && (
              <span className="text-red-600 text-xs">
                {formik.errors.gradYear}
              </span>
            )}
          </div>
          <InputField label="GPA" name="gpa" formik={formik} type="number" />

          <MultiSelector
            label="Current Status"
            name="status"
            options={statuses}
            formik={formik}
            isMulti={true}
          />
        </div>
      </div>
    </form>
  );
}
