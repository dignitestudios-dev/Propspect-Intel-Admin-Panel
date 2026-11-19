import { Sparkles } from "lucide-react";
import { useState } from "react";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import { ErrorToast } from "../../global/Toaster";

export default function AiLogoModal({ isOpen, onClose, onBack, onUseLogo, setAiPrompt, aiPrompt, generateImage }) {
  const [loading, setLoading] = useState(false);
  const [generatedLogo, setGeneratedLogo] = useState(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!aiPrompt) {
      ErrorToast("Please Enter Prompt");
      return;
    }
    try {
      setLoading(true);
      const img = await generateImage(aiPrompt);

      setGeneratedLogo(img);
    } catch (err) {
      console.error(err);
      ErrorToast("Failed to generate image");
    } finally {
      setLoading(false);
    }
  };
  const handleUseLogo = () => {
    if (generatedLogo) {
      onUseLogo(generatedLogo);
      onClose();
    }
  };


  return (
    <Dialog
      open
      onClose={onClose}
      title="AI generated logo"
      description="Describe the logo you want, then generate and preview it."
      footer={
        <>
          <Button variant="secondary" onClick={onBack || onClose}>
            Back
          </Button>
          <Button variant="primary" onClick={handleUseLogo} disabled={!generatedLogo}>
            Use logo
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="ai-logo-prompt" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-ink-700">
            <Sparkles className="h-4 w-4 text-signal" />
            Prompt
          </label>
          <textarea
            id="ai-logo-prompt"
            value={aiPrompt}
            onChange={(e) => {
              if (e.target.value.length <= 1000) {
                setAiPrompt(e.target.value);
              }
            }}
            maxLength={1000}
            data-autofocus
            className="h-24 w-full resize-none rounded-lg border border-ink-900/[0.12] bg-white/70 px-3 py-2.5 text-sm text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
            placeholder="Enter your prompt here..."
          />
          <div className={`mt-1 text-right text-xs tabular-nums ${aiPrompt.length > 900 ? "text-red-600" : "text-ink-400"}`}>
            {aiPrompt.length}/1000
          </div>
          <Button variant="primary" className="mt-1 w-full" onClick={handleGenerate} loading={loading}>
            {loading ? "Generating" : "Generate logo"}
          </Button>
        </div>

        <div className="flex h-56 w-full items-center justify-center rounded-xl border-2 border-dashed border-ink-200 bg-white/40">
          {generatedLogo ? (
            <img src={generatedLogo} alt="Generated logo" className="h-40 w-40 object-contain" />
          ) : (
            <span className="text-sm text-ink-400">Your logo preview appears here</span>
          )}
        </div>
      </div>
    </Dialog>
  );
}
