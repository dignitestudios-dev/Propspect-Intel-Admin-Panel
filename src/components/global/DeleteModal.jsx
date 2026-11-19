import Dialog from "../../ui/Dialog";
import Button from "../../ui/Button";

const DeleteModal = ({ onClick, onNext, title, message, loading }) => {
  return (
    <Dialog
      open
      size="sm"
      onClose={() => !loading && onClick?.()}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClick} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onNext} loading={loading} data-autofocus>
            {loading ? "Deleting" : "Delete"}
          </Button>
        </>
      }
    >
      {message && <p className="text-sm leading-relaxed text-ink-600">{message}</p>}
    </Dialog>
  );
};

export default DeleteModal;
