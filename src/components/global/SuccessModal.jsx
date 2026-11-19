import { CheckCircle2 } from "lucide-react";
import Dialog from "../../ui/Dialog";
import Button from "../../ui/Button";

const SuccessModal = ({ onClick, title, message }) => {
  return (
    <Dialog
      open
      size="sm"
      onClose={onClick}
      footer={
        <Button variant="primary" onClick={onClick} data-autofocus>
          Done
        </Button>
      }
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-ink">{title}</p>
          {message && <p className="mt-0.5 text-[13px] text-ink-500">{message}</p>}
        </div>
      </div>
    </Dialog>
  );
};

export default SuccessModal;
