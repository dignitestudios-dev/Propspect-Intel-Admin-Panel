import { useFormik } from "formik";
import React, { useEffect } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "../../lib/store/hook";
import { updateSection } from "../../lib/store/feature/athleteFormSlice";
import { familyInfoSchema } from "../../schema/athleteFormSchema/athleteSchema";
import { InputField } from "./InputField";
import { Flagus } from "../../assets/export";

export default function Family({ onNext, setSubmit }) {
  const familyInfo = useAppSelector((s) => s.athleteForm.formData.family);
  const dispatch = useAppDispatch();
  const initialSiblings = React.useMemo(() => {
    if (!familyInfo?.siblings || familyInfo.siblings.length === 0) {
      return [];
    }

    return familyInfo.siblings.map((s) => ({
      id: s.id ?? s.name,
      type: s.type || "None",
      name: s.name || "",
      dob: s.dob ? s.dob.split("T")[0] : "",
    }));
  }, [familyInfo?.siblings]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      motherName: familyInfo?.motherName || "",
      fatherName: familyInfo?.fatherName || "",
      motherDob: familyInfo?.motherDob
        ? new Date(familyInfo?.motherDob).toISOString().split("T")[0]
        : "",
      motherOccupation: familyInfo?.motherOccupation || "",
      motherContact: familyInfo?.motherContact || "",
      fatherDob: familyInfo?.fatherDob
        ? new Date(familyInfo?.fatherDob).toISOString().split("T")[0]
        : "",
      fatherOccupation: familyInfo?.fatherOccupation || "",
      fatherContact: familyInfo?.fatherContact || "",
      keyInfluences: familyInfo?.keyInfluences || "",
      siblings: initialSiblings,
    },
    validationSchema: familyInfoSchema,
    onSubmit: (values) => {
      dispatch(updateSection({ section: "family", data: values }));
      onNext();
    },
  });

  useEffect(() => {
    setSubmit(() => formik.submitForm);
  }, []);

  return (
    <div className="min-h-screen font-sans">
      <div className="rounded-3xl max-w-6xl mx-auto min-h-[600px] flex flex-col justify-between">
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InputField
              label="Mother"
              placeholder="Enter name"
              name={"motherName"}
              formik={formik}
              maxLength={50}
            />
            <InputField
              label="Date of Birth"
              max={new Date().toISOString().split("T")[0]}
              type="date"
              placeholder="Age here"
              name={"motherDob"}
              formik={formik}
            />
            <InputField
              label="Occupation"
              placeholder="Enter occupation"
              maxLength={50}
              name={"motherOccupation"}
              formik={formik}
            />

            <div>
              <div className="bg-white/70 rounded-xl px-4 py-6 border border-ink-900/[0.12] flex items-center gap-2">
                {/* US Flag + Code */}

                <span className="text-xl pr-2">
                  <img src={Flagus} alt="US flag" className="w-6 h-4 mr-2" />
                </span>

                <span className="text-sm text-ink-500">+1</span>

                {/* Phone Input */}
                <input
                  name="motherContact"
                  value={formik.values.motherContact}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full outline-none text-sm pl-1"
                  placeholder="Enter phone number"
                  maxLength={10}
                />
              </div>
              {formik.touched.motherContact && formik.errors.motherContact && (
                <span className="text-red-600 text-xs">
                  {formik.errors.motherContact}
                </span>
              )}
            </div>

            {/*             
            <InputField label="Contact" placeholder="Contact here" name={'motherContact'} formik={formik} /> */}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InputField
              label="Father"
              maxLength={50}
              placeholder="Father Name"
              name={"fatherName"}
              formik={formik}
            />
            <InputField
              label="Date of Birth"
              max={new Date().toISOString().split("T")[0]}
              type="date"
              placeholder="Age here"
              name={"fatherDob"}
              formik={formik}
            />
            <InputField
              label="Occupation"
              placeholder="Enter occupation"
              maxLength={50}
              name={"fatherOccupation"}
              formik={formik}
            />

            <div>
              <div className="bg-white/70 rounded-xl px-4 py-6 border border-ink-900/[0.12] flex items-center gap-2">
                {/* US Flag + Code */}

                <span className="text-xl pr-2">
                  <img src={Flagus} alt="US flag" className="w-6 h-4 mr-2" />
                </span>

                <span className="text-sm text-ink-500">+1</span>

                {/* Phone Input */}
                <input
                  name="fatherContact"
                  value={formik.values.fatherContact}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full outline-none text-sm pl-1"
                  placeholder="Enter phone number"
                  maxLength={10}
                />
              </div>
              {formik.touched.fatherContact && formik.errors.fatherContact && (
                <span className="text-red-600 text-xs">
                  {formik.errors.fatherContact}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-ink">Sibling</h3>
              {formik.values.siblings.length === 0 && (
                <button
                  type="button"
                  onClick={() =>
                    formik.setFieldValue("siblings", [
                      { id: Date.now(), type: "Brother", name: "", dob: "" },
                    ])
                  }
                  className="p-2 rounded-xl border border-ink-900/[0.12] bg-white/70 text-green-500 hover:bg-green-50 transition-colors flex items-center gap-1 text-sm"
                >
                  <FiPlus size={16} /> Add Sibling
                </button>
              )}
            </div>
            {formik.values.siblings.length === 0 ? (
              <p className="text-ink-400 text-sm">No siblings added.</p>
            ) : (
              formik.values.siblings.map((sibling, index) => (
                <div key={sibling.id} className="flex items-end gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4 flex-grow">
                    <div className="flex flex-col gap-1 w-full">
                      <div className="bg-white/70 rounded-xl px-4 py-3 border border-ink-900/[0.12] w-full">
                        <label className="text-xs text-ink-400">
                          Relation
                        </label>
                        <select
                          name={`siblings[${index}].type`}
                          value={formik.values.siblings[index].type}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          className="w-full outline-none text-sm bg-transparent "
                        >
                          <option value="Brother">Brother</option>
                          <option value="Sister">Sister</option>
                        </select>
                      </div>
                      {formik.touched.siblings &&
                        formik.errors.siblings &&
                        formik.errors.siblings[index] && (
                          <span className="text-red-600 text-xs">
                            {formik.errors.siblings[index].type}
                          </span>
                        )}
                    </div>
                    <div>
                      <InputField
                        label="Name"
                        name={`siblings[${index}].name`}
                        placeholder="Enter name"
                        formik={formik}
                        maxLength={50}
                      />
                    </div>
                    <div className="h-[20px]">
                      <InputField
                        label="Date of Birth"
                        name={`siblings[${index}].dob`}
                        placeholder="Age here"
                        type="date"
                        formik={formik}
                        max={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 mb-1">
                    <button
                      type="button"
                      onClick={() => {
                        const newSiblings = [...formik.values.siblings];
                        newSiblings.splice(index, 1);
                        formik.setFieldValue("siblings", newSiblings);
                      }}
                      className="p-3 rounded-xl border border-ink-900/[0.12] bg-white/70 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <FiX size={18} />
                    </button>

                    {index === formik.values.siblings.length - 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          formik.setFieldValue("siblings", [
                            ...formik.values.siblings,
                            {
                              id: Date.now(),
                              type: "Brother",
                              name: "",
                              dob: "",
                            },
                          ])
                        }
                        className="p-3 rounded-xl border border-ink-900/[0.12] bg-white/70 text-green-500 hover:bg-green-50 transition-colors"
                      >
                        <FiPlus size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="space-y-2">
            <label className="font-semibold text-ink">
              Key Influences (Coach)
            </label>
            <textarea
              name="keyInfluences"
              className="w-full h-32 p-4 bg-white/70 rounded-2xl border border-ink-900/[0.12] outline-none placeholder:text-ink-400 text-sm shadow-card"
              placeholder="Coach Quote here"
              value={formik.values.keyInfluences}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.keyInfluences && formik.errors.keyInfluences && (
              <span className="text-red-600 text-xs">
                {formik.errors.keyInfluences}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
