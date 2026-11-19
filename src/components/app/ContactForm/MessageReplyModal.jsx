import { useFormik } from "formik";
import { QueryMessageSchema } from "../../../schema/notiSchema/NotiSchema";
import axiosinstance from "../../../axios";
import { ErrorToast, SuccessToast } from "../../global/Toaster";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import { TextField, TextArea } from "../../../ui/Field";

const MessageReplyModal = ({ onClick, onNext, contactDetail, loading: detailLoading }) => {
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()
  const formik = useFormik({
    initialValues: {
      subject: "",
      message: ""
    },
    validationSchema: QueryMessageSchema,

    onSubmit: async (values) => {
      const payload = {
        subject: values.subject,
        reply: values.message
      }
      setLoading(true)
      try {
        const response = await axiosinstance.patch(`/contact/reply/${contactDetail?._id}`, payload)
        if (response?.status === 200 || response?.status === 201) {
          SuccessToast(response?.data?.message)
          onNext()
          queryClient.invalidateQueries({
            queryKey: ["contact"]
          })
          queryClient.invalidateQueries({
            queryKey: ["contactstats"]
          })
          queryClient.invalidateQueries({
            queryKey: ["contactCount"]
          })
        }
      } catch (err) {
        ErrorToast(err?.response?.data?.message)
      } finally {
        setLoading(false)
      }


    },
  });
  return (
    <Dialog
      open
      onClose={onClick}
      title="Reply to query"
      description={detailLoading ? "Loading message..." : `Send an email response to ${contactDetail?.name || "the sender"} (${contactDetail?.email || ""})`}
      footer={
        <>
          <Button variant="secondary" onClick={onClick} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={formik.handleSubmit} loading={loading} disabled={detailLoading}>
            {loading ? "Sending mail" : "Send mail"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <p className="mb-1.5 text-[13px] font-medium text-ink-700">Original message</p>
          {detailLoading ? (
            <div className="animate-pulse space-y-2 rounded-xl border border-ink-900/[0.12] bg-white/50 p-3" role="status" aria-label="Loading message">
              <div className="h-3.5 w-full rounded bg-ink-100" />
              <div className="h-3.5 w-2/3 rounded bg-ink-100" />
            </div>
          ) : (
            <div className="max-h-32 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-ink-900/[0.12] bg-white/50 p-3 text-sm leading-relaxed text-ink-600">
              {contactDetail?.message}
            </div>
          )}
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
          <TextField
            label="Subject"
            type="text"
            name="subject"
            value={formik.values.subject}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Enter subject"
            maxLength={150}
            data-autofocus
            error={formik.touched.subject && formik.errors.subject ? formik.errors.subject : ""}
          />

          <TextArea
            label="Message"
            value={formik?.values?.message}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            name="message"
            maxLength={300}
            placeholder="Write your reply"
            error={formik.touched.message && formik.errors.message ? formik.errors.message : ""}
          />
          <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
            Send mail
          </button>
        </form>
      </div>
    </Dialog>
  );
};

export default MessageReplyModal;
