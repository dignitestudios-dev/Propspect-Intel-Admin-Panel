/* eslint-disable react/prop-types */
import { Upload, Trash2, Sparkles } from "lucide-react";
import { useState } from "react";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import { TextField } from "../../../ui/Field";
import AiLogoModal from "./AiLogoModal";
import axios from "axios";
import { ErrorToast, SuccessToast } from "../../global/Toaster";
import axiosinstance from "../../../axios";
import { base64ToBinaryFile } from "../../../lib/helpers";
import { useQueryClient } from "@tanstack/react-query";

const CreateSchoolModal = ({
  onClick,
  onNext,
  editMode,
  subject,
  setSubject,
  logo,
  setLogo,
  setPage
}) => {
  const query = useQueryClient();
  const [error, setError] = useState("");
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const [aiPrompt, setAiPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const handleGenerate = () => {
    if (subject.length === 0) {
      ErrorToast("Please enter Subject");
    } else {
      setIsAiModalOpen(true);
    }
  };
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      ErrorToast("File is too large! Max 50MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setLogo({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        src: reader.result, // base64
        file: file, // actual file
      });
    };
    reader.readAsDataURL(file);
  };
  const generateImage = async () => {
    const payload = {
      schoolName: subject,
      prompt: aiPrompt,
    };
    try {
      const response = await axiosinstance.post("/school/ai/logo", payload);
      if (response?.status === 200 || response?.status === 201) {
        const data = response.data.data;

        if (data) return `data:image/png;base64,${data}`;
      }
    } catch (error) {
      console.error("Error generating image:", error);
      return null;
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
  };
  async function resizeBase64Image(base64Str, maxWidth = 512, maxHeight = 512) {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/png"));
      };
    });
  }

  const handleAddOrEditSchool = async () => {
    if (!subject) return setError("Please enter School Name");

    // const validNameRegex = /^[A-Za-z0-9-& ]+$/;
    // if (!validNameRegex.test(subject.trim())) {
    //   return setError(
    //     "School Name can only contain letters, numbers, and spaces",
    //   );
    // }

    setLoading(true);
    try {
      const fd = new FormData();
      if (editMode?._id) {
        if (subject.trim() !== editMode.name) {
          fd.append("name", subject.trim());
        }
      } else {
        fd.append("name", subject.trim());
      }

      if (logo?.src?.startsWith("data:image")) {
        let smallBase64 = await resizeBase64Image(logo.src);
        const file = logo.file || base64ToBinaryFile(smallBase64, "logo.png");
        fd.append("logo", file);
      }

      let response;
      if (editMode?._id) {
        response = await axiosinstance.patch(`/school/${editMode._id}`, fd);
      } else {
        response = await axiosinstance.post("/school", fd);
      }

      if (response?.status === 200 || response?.status === 201) {
        const message =
          response?.data?.message ||
          (editMode?._id
            ? "School updated successfully"
            : "School added successfully");
        SuccessToast(message);
        query.invalidateQueries({ queryKey: ["school"] });
        setPage(1); 
        onNext();
      }
    } catch (err) {
      ErrorToast(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        open
        onClose={onClick}
        dismissible={!isAiModalOpen}
        title={editMode?._id ? "Edit school" : "Add school"}
        footer={
          <>
            <Button variant="secondary" onClick={onClick} disabled={loading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddOrEditSchool} loading={loading}>
              {loading
                ? editMode?._id
                  ? "Updating"
                  : "Adding"
                : editMode?._id
                  ? "Update school"
                  : "Add school"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField
            label="School name"
            type="text"
            value={subject}
            maxLength={40}
            placeholder="Enter name"
            data-autofocus
            onChange={(e) => {
              setSubject(e.target.value);
              setError("");
            }}
            error={error}
          />

          {!logo ? (
            <>
              <Button type="button" variant="secondary" className="w-full" onClick={handleGenerate}>
                <Sparkles className="h-4 w-4 text-signal" />
                Generate logo with AI
              </Button>

              <label
                htmlFor="manualLogoUpload"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-ink-200 bg-white/40 px-6 py-10 text-center transition-colors hover:border-signal/50 hover:bg-signal-50/40"
              >
                <Upload className="mb-3 h-8 w-8 text-ink-400" />
                <span className="text-sm font-semibold text-ink">Upload school logo</span>
                <span className="mt-1 text-xs text-ink-500">Click to browse files · Max 50MB per file</span>
                <input
                  type="file"
                  accept="image/*"
                  id="manualLogoUpload"
                  className="sr-only"
                  onChange={handleFileUpload}
                />
              </label>
            </>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-900/[0.12] bg-white/60 p-3 shadow-card">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink-900/10 bg-white">
                  <img src={logo?.src} alt="" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{logo.name}</p>
                  <p className="text-xs text-ink-500">{logo.size}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleRemoveLogo}
                aria-label="Remove logo"
                title="Remove logo"
                className="hover:!bg-red-50 hover:!text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </Dialog>

      <AiLogoModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onBack={() => setIsAiModalOpen(false)}
        aiPrompt={aiPrompt}
        setAiPrompt={setAiPrompt}
        generateImage={generateImage}
        onUseLogo={(imgSrc) => {
          // imgSrc = Base64 or URL from modal
          setLogo({
            name: "AI_Generated_Logo.png",
            size: "1.2 mb",
            src: imgSrc,
          });
          setIsAiModalOpen(false);
        }}
      />
    </>
  );
};

export default CreateSchoolModal;
