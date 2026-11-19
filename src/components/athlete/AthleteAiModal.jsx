/* eslint-disable react/prop-types */

import { useNavigate } from "react-router";
import { useAppDispatch } from "../../lib/store/hook";
import { setFormData, setMode } from "../../lib/store/feature/athleteFormSlice";
import { useState } from "react";
import { ErrorToast, SuccessToast } from "../global/Toaster";
import axiosinstance from "../../axios";
import Dialog from "../../ui/Dialog";
import Button from "../../ui/Button";

const AthleteAiModal = ({ onClick }) => {
  const [aiPrompt, setAiPrompt] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // ✅ Close handler (clean)
  const handleClose = () => {
    onClick();
  };

  const handleAiAtheleteCreate = async () => {
    if (!aiPrompt) {
      setError("Please Enter Prompt");
      return;
    }

    const payload = { prompt: aiPrompt };

    setLoading(true);
    try {
      const response = await axiosinstance.post(
        "/athlete/ai/generate/json",
        payload
      );

      if (response.status === 200 || response.status === 201) {
        SuccessToast(response?.data?.message);
        dispatch(setFormData(response?.data?.data));
        dispatch(setMode("ai"));
        navigate("/app/athleteform");
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open
      onClose={handleClose}
      size="lg"
      title="Add prompt"
      description="Describe the athlete and we will fill the form for you."
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAiAtheleteCreate} loading={loading}>
            {loading ? "Filling form" : "Fill form"}
          </Button>
        </>
      }
    >
      <label htmlFor="athlete-ai-prompt" className="mb-1.5 block text-[13px] font-medium text-ink-700">
        Prompt
      </label>
      <textarea
        id="athlete-ai-prompt"
        placeholder="Type prompt here"
        value={aiPrompt}
        data-autofocus
        onChange={(e) => {
          setAiPrompt(e.target.value);
          setError("");
        }}
        className={`min-h-[140px] w-full resize-y rounded-lg border bg-white/70 px-3 py-2.5 text-sm text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20 ${error ? "border-red-500" : "border-ink-900/[0.12]"}`}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </Dialog>
  );
};

export default AthleteAiModal;