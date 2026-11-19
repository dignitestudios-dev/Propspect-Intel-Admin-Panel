/* eslint-disable react/prop-types */

import { useNavigate } from "react-router";
import { UserPlus, Sparkles } from "lucide-react";
import { useAppDispatch } from "../../lib/store/hook";
import { resetForm, setMode } from "../../lib/store/feature/athleteFormSlice";
import Dialog from "../../ui/Dialog";

const AddAthleteModal = ({ onClick, handleAiModal }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  return (
    <Dialog open onClose={onClick} title="Add athlete" description="Choose how you want to create the profile.">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            dispatch(resetForm());
            dispatch(setMode("create"));
            navigate("/app/athleteform");
          }}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-ink-900/[0.12] bg-white/60 px-4 py-8 text-center shadow-card transition-colors hover:border-signal/40 hover:bg-signal-50/50"
        >
          <UserPlus className="h-6 w-6 text-signal" />
          <span className="text-sm font-semibold text-ink">Add manually</span>
          <span className="text-xs text-ink-500">Fill in the profile form yourself</span>
        </button>
        <button
          type="button"
          onClick={handleAiModal}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-ink-900/[0.12] bg-white/60 px-4 py-8 text-center shadow-card transition-colors hover:border-indigo-300 hover:bg-indigo-50/60"
        >
          <Sparkles className="h-6 w-6 text-indigo-500" />
          <span className="text-sm font-semibold text-ink">Use AI</span>
          <span className="text-xs text-ink-500">Describe the athlete and we fill the form</span>
        </button>
      </div>
    </Dialog>
  );
};

export default AddAthleteModal;
