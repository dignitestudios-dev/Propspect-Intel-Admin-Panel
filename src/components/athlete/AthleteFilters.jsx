import { useEffect, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import Popover from "../../ui/Popover";
import Dialog from "../../ui/Dialog";
import Button from "../../ui/Button";
import { cn } from "../../ui/cn";

// Same filter controls as the user web app's athlete list.

// Full names, the same as the table's Position column.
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
const GRAD_YEARS = ["2027", "2028", "2029", "2030", "2031"];
const REQUESTS = [
  { label: "With requests", value: "true" },
  { label: "Without requests", value: "false" },
];

export const NO_FILTERS = { gradYear: "", positions: [], minAge: "", maxAge: "", hasRequests: "" };

const requestsName = (v) => REQUESTS.find((r) => r.value === v)?.label || "";
const summarize = (labels) => (labels.length <= 2 ? labels.join(", ") : `${labels[0]} +${labels.length - 1}`);
const ageLabel = ({ minAge, maxAge }) => {
  if (minAge && maxAge) return `${minAge}–${maxAge}`;
  if (minAge) return `${minAge}+`;
  return maxAge ? `Up to ${maxAge}` : "";
};
/** How many filters have something picked. */
const countFilters = (f) => [f.positions.length, ageLabel(f), f.hasRequests, f.gradYear].filter(Boolean).length;

const optionBtn = (active) =>
  cn(
    "h-8 whitespace-nowrap rounded-md border px-2 text-[13px] font-medium transition-colors",
    active ? "border-signal bg-signal-50 text-signal-700" : "border-white/80 bg-white/70 text-ink-600 hover:bg-white",
  );

/* ------------------------------ Filter pieces ------------------------------ */

function PositionGrid({ value, onChange }) {
  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex items-center justify-between text-xs text-ink-500">
          <span>{value.length} selected</span>
          <button type="button" onClick={() => onChange([])} className="font-medium text-signal-700 hover:underline">
            Clear
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-1.5">
        {POSITIONS.map((p) => {
          const on = value.includes(p);
          return (
            <button
              key={p}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== p) : [...value, p])}
              className={optionBtn(on)}
            >
              {p}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** One value at a time; pressing the picked one again removes it. */
function OptionGrid({ options, value, onChange, className }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? "" : o.value)}
            className={cn(optionBtn(on), "tabular-nums")}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const YEAR_OPTIONS = GRAD_YEARS.map((y) => ({ label: y, value: y }));

function AgeFields({ minAge, maxAge, onChange }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {[
          ["minAge", "From", minAge],
          ["maxAge", "To", maxAge],
        ].map(([key, label, value]) => (
          <label key={key} className="block">
            <span className="mb-1 block text-xs font-medium text-ink-600">{label}</span>
            <input
              type="text"
              inputMode="numeric"
              value={value}
              onChange={(e) => onChange({ [key]: e.target.value.replace(/\D/g, "").slice(0, 2) })}
              className="h-9 w-full rounded-md border border-ink-200 bg-white px-2.5 text-sm text-ink focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
            />
          </label>
        ))}
      </div>
      {minAge && maxAge && Number(minAge) > Number(maxAge) && (
        <p className="mt-1.5 text-xs text-red-600">&quot;From&quot; can&apos;t be more than &quot;To&quot;.</p>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="border-b border-ink-900/10 py-4 first:pt-0 last:border-0">
      <h3 className="mb-2.5 text-[13px] font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

/* ------------------------- Slide-over (right-hand) ------------------------- */

/** Every filter in one panel. Choices are only applied when "Apply filters" is pressed. */
function FilterDrawer({ open, onClose, filters, onChange }) {
  const [draft, setDraft] = useState(filters);

  // Each time the panel opens it starts from what is currently applied.
  useEffect(() => {
    if (open) setDraft(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const patch = (next) => setDraft((p) => ({ ...p, ...next }));
  const count = countFilters(draft);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant="drawer"
      title="All filters"
      description="Pick filters, then apply them to the list."
      footer={
        <>
          <Button variant="ghost" onClick={() => setDraft(NO_FILTERS)} disabled={count === 0}>
            Reset
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onChange(draft);
              onClose();
            }}
            data-autofocus
          >
            Apply filters{count > 0 ? ` (${count})` : ""}
          </Button>
        </>
      }
    >
      <Section title="Position">
        <PositionGrid value={draft.positions} onChange={(positions) => patch({ positions })} />
      </Section>
      <Section title="Age">
        <AgeFields minAge={draft.minAge} maxAge={draft.maxAge} onChange={patch} />
      </Section>
      <Section title="Requests">
        <OptionGrid options={REQUESTS} value={draft.hasRequests} onChange={(hasRequests) => patch({ hasRequests })} className="grid-cols-2" />
      </Section>
      <Section title="Class year">
        <OptionGrid options={YEAR_OPTIONS} value={draft.gradYear} onChange={(gradYear) => patch({ gradYear })} className="grid-cols-3" />
      </Section>
    </Dialog>
  );
}

/* -------------------------------- Filter bar -------------------------------- */

function FilterPopover({ label, name = label, value, panelClassName, children }) {
  return (
    <Popover
      label={name}
      panelClassName={cn("p-3", panelClassName)}
      trigger={({ triggerProps, open }) => (
        <button
          type="button"
          {...triggerProps}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors",
            value
              ? "border-signal/40 bg-signal/10 text-signal-700"
              : "border-ink-900/[0.12] bg-white/70 text-ink-700 shadow-card hover:bg-white",
          )}
        >
          <span>{label}</span>
          {value && <span className="max-w-[180px] truncate font-semibold">{value}</span>}
          <ChevronDown className={cn("h-3.5 w-3.5 opacity-50 transition-transform", open && "rotate-180")} />
        </button>
      )}
    >
      {children}
    </Popover>
  );
}

/** Applied filters, each removable on its own. */
function AppliedChips({ filters, patch }) {
  const chips = [
    ...filters.positions.map((v) => ({
      label: "Position",
      value: v,
      clear: () => patch({ positions: filters.positions.filter((x) => x !== v) }),
    })),
    ageLabel(filters) && { label: "Age", value: ageLabel(filters), clear: () => patch({ minAge: "", maxAge: "" }) },
    filters.hasRequests && { label: "Requests", value: requestsName(filters.hasRequests), clear: () => patch({ hasRequests: "" }) },
    filters.gradYear && { label: "Class", value: filters.gradYear, clear: () => patch({ gradYear: "" }) },
  ].filter(Boolean);

  if (chips.length === 0) return null;
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Applied filters">
      {chips.map((c) => (
        <li key={`${c.label}-${c.value}`}>
          <button
            type="button"
            onClick={c.clear}
            aria-label={`Remove ${c.label} filter: ${c.value}`}
            className="group inline-flex h-6 items-center gap-1 rounded-md border border-ink-900/[0.1] bg-white/70 pl-2 pr-1 text-xs text-ink-600 transition-colors hover:bg-white"
          >
            <span className="text-ink-500">{c.label}:</span>
            <span className="max-w-[140px] truncate font-semibold text-ink">{c.value}</span>
            <X className="h-3 w-3 text-ink-400 group-hover:text-ink" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** A popover per filter from md up, an "All filters" panel at every size, and chips for what is applied. */
export default function AthleteFilters({ filters, onChange }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const patch = (next) => onChange({ ...filters, ...next });
  const count = countFilters(filters);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          <FilterPopover label="Position" value={summarize(filters.positions)} panelClassName="w-72">
            <PositionGrid value={filters.positions} onChange={(positions) => patch({ positions })} />
          </FilterPopover>
          <FilterPopover label="Age" value={ageLabel(filters)} panelClassName="w-56">
            <AgeFields minAge={filters.minAge} maxAge={filters.maxAge} onChange={patch} />
          </FilterPopover>
          <FilterPopover label="Requests" value={requestsName(filters.hasRequests)} panelClassName="w-72">
            <OptionGrid options={REQUESTS} value={filters.hasRequests} onChange={(hasRequests) => patch({ hasRequests })} className="grid-cols-2" />
          </FilterPopover>
          <FilterPopover label="Class" name="Class year" value={filters.gradYear} panelClassName="w-64">
            <OptionGrid options={YEAR_OPTIONS} value={filters.gradYear} onChange={(gradYear) => patch({ gradYear })} className="grid-cols-3" />
          </FilterPopover>
          {count > 0 && (
            <button
              type="button"
              onClick={() => onChange(NO_FILTERS)}
              className="inline-flex h-9 items-center rounded-md px-2.5 text-[13px] font-medium text-ink-500 hover:bg-white/60 hover:text-ink"
            >
              Clear all
            </button>
          )}
        </div>

        <Button variant="secondary" onClick={() => setDrawerOpen(true)} className="w-full md:ml-auto md:w-auto" aria-haspopup="dialog">
          <SlidersHorizontal className="h-4 w-4" />
          All filters
          {count > 0 && (
            <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-signal px-1.5 text-[11px] font-semibold text-white">
              {count}
            </span>
          )}
        </Button>
      </div>

      <AppliedChips filters={filters} patch={patch} />
      <FilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} filters={filters} onChange={onChange} />
    </div>
  );
}
