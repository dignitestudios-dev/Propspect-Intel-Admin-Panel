export const InputField = ({
  label,
  name,
  formik,
  type = "text",
  max,
  maxLength,
  disabled,
}) => {
  const getNested = (path, obj) =>
    path
      .split(/[\.\[\]]/)
      .filter(Boolean)
      .reduce((o, k) => o?.[k], obj);
  const value = getNested(name, formik.values) || "";
  const error = getNested(name, formik.errors);
  const touched = getNested(name, formik.touched);
  const showError = touched && error;
  const id = `field-${name}`;

  return (
    <div className="flex flex-col gap-1">
      <div
        className={`rounded-xl border bg-white/70 px-3.5 py-2.5 shadow-card transition-colors focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20 ${
          showError ? "border-red-500" : "border-ink-900/[0.12]"
        } ${disabled ? "opacity-60" : ""}`}
      >
        <label htmlFor={id} className="block text-xs font-medium text-ink-500">
          {label}
        </label>
        <input
          id={id}
          type={type}
          min={type === "number" ? 0 : undefined}
          name={name}
          value={value}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          max={max}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={showError ? true : undefined}
        />
      </div>
      {showError && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
    </div>
  );
};
