/* eslint-disable react/prop-types */

import { formatDate } from "../../../lib/helpers";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import Badge from "../../../ui/Badge";

/** Placeholder shown while a single query is being fetched. */
export const ContactDetailSkeleton = ({ rows = 2 }) => (
  <div className="animate-pulse space-y-4" role="status" aria-label="Loading message">
    <div className="grid grid-cols-2 gap-4 rounded-xl border border-ink-900/[0.12] bg-white/50 p-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-3 w-12 rounded bg-ink-100" />
          <div className="h-4 w-3/4 rounded bg-ink-100" />
        </div>
      ))}
    </div>
    <div className="space-y-2">
      <div className="h-3 w-24 rounded bg-ink-100" />
      <div className="space-y-2 rounded-xl border border-ink-900/[0.12] bg-white/50 p-4">
        {Array.from({ length: rows + 1 }).map((_, i) => (
          <div key={i} className={"h-3.5 rounded bg-ink-100 " + (i === rows ? "w-1/2" : "w-full")} />
        ))}
      </div>
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div>
    <p className="text-xs text-ink-500">{label}</p>
    <div className="mt-0.5 text-sm font-medium text-ink">{children}</div>
  </div>
);

const MessageDetailModal = ({ onClick, onNext, contactDetail, loading }) => {
  return (
    <Dialog
      open
      onClose={onClick}
      title="Message details"
      footer={
        <>
          <Button variant="secondary" onClick={onClick}>
            Close
          </Button>
          {!loading && contactDetail?.emailStatus === "Pending" && (
            <Button variant="primary" onClick={onNext}>
              Reply
            </Button>
          )}
        </>
      }
    >
      {loading ? (
        <ContactDetailSkeleton rows={3} />
      ) : (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 rounded-xl border border-ink-900/[0.12] bg-white/50 p-4">
          <Field label="Name">{contactDetail?.name}</Field>
          <Field label="Email">
            <span className="break-all">{contactDetail?.email}</span>
          </Field>
          <Field label="Status">
            {contactDetail?.emailStatus && (
              <Badge tone={contactDetail?.emailStatus === "Replied" ? "success" : "warn"}>
                {contactDetail?.emailStatus}
              </Badge>
            )}
          </Field>
          <Field label="Date">{formatDate(contactDetail?.createdAt)}</Field>
        </div>

        <div>
          <p className="mb-1.5 text-[13px] font-medium text-ink-700">Full message</p>
          <div className="whitespace-pre-wrap break-words rounded-xl border border-ink-900/[0.12] bg-white/50 p-4 text-sm leading-relaxed text-ink-700">
            {contactDetail?.message}
          </div>
        </div>
      </div>
      )}
    </Dialog>
  );
};

export default MessageDetailModal;
