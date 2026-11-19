export const Selector = ({ label, name, options, formik }) => (
    <div className="md:col-span-2 flex flex-col gap-2">
        <label className="block text-[13px] font-medium text-ink-700">{label}</label>

        <div className="flex flex-wrap gap-2">
            {options.map((opt) => (
                <button
                    key={opt}
                    type="button"
                    onClick={() => formik.setFieldValue(name, opt)}
                    className={`h-9 rounded-lg border px-4 text-[13px] font-medium transition-colors ${formik.values[name] === opt
                        ? "border-signal bg-signal text-white"
                        : "border-ink-900/[0.12] bg-white/70 text-ink-600 shadow-card hover:bg-white"
                        }`}
                >
                    {opt}
                </button>
            ))}
        </div>

        {formik.touched[name] && formik.errors[name] && (
            <span className="text-xs text-red-600">{formik.errors[name]}</span>
        )}
    </div>
);