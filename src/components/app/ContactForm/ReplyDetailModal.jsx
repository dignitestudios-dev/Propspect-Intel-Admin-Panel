/* eslint-disable react/prop-types */

import { formatDate } from "../../../lib/helpers";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import Badge from "../../../ui/Badge";
import { ContactDetailSkeleton } from "./MessageDetailModal";

const Field = ({ label, children }) => (
  <div>
    <p className="text-xs text-ink-500">{label}</p>
    <div className="mt-0.5 text-sm font-medium text-ink">{children}</div>
  </div>
);

const ReplyDetailModal = ({ onClick, contactDetail, loading }) => {
  return (
    <Dialog
      open
      onClose={onClick}
      title="Message details"
      footer={
        <Button variant="secondary" onClick={onClick}>
          Close
        </Button>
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
          <Field label="Replied on">{formatDate(contactDetail?.updatedAt)}</Field>
        </div>

        <div>
          <p className="mb-1.5 text-[13px] font-medium text-ink-700">Original message</p>
          <div className="whitespace-pre-wrap break-words rounded-xl border border-ink-900/[0.12] bg-white/50 p-4 text-sm leading-relaxed text-ink-700">
            {contactDetail?.message || "N/A"}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[13px] font-medium text-ink-700">Reply</p>
          <div className="space-y-3 rounded-xl border border-signal/20 bg-signal-50/60 p-4">
            <div>
              <p className="text-xs text-ink-500">Subject</p>
              <p className="text-sm font-medium text-ink">Re: {contactDetail?.subject || "N/A"}</p>
            </div>
            <div>
              <p className="text-xs text-ink-500">Message</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-700">
                {contactDetail?.reply}
              </p>
            </div>
          </div>
        </div>
      </div>
      )}
    </Dialog>
  );
};

export default ReplyDetailModal;
