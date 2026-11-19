import { cn } from "./cn";

const TONES = {
  success: "bg-emerald-50 text-emerald-800 ring-emerald-600/25",
  warn: "bg-amber-50 text-amber-800 ring-amber-600/25",
  danger: "bg-red-50 text-red-700 ring-red-600/25",
  info: "bg-signal-50 text-signal-700 ring-signal/25",
  neutral: "bg-ink-100 text-ink-600 ring-ink-400/25",
};
const DOTS = {
  success: "bg-emerald-600",
  warn: "bg-amber-500",
  danger: "bg-red-600",
  info: "bg-signal",
  neutral: "bg-ink-400",
};

/** Small status pill with a dot. */
export default function Badge({ tone = "neutral", dot = true, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", DOTS[tone])} />}
      {children}
    </span>
  );
}
