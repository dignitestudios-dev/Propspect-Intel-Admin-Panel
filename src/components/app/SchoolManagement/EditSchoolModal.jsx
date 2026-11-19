/* eslint-disable react/prop-types */
import { useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import { TextField } from "../../../ui/Field";
import AiLogoModal from "./AiLogoModal";

const EditSchoolModal = ({ onClick, school }) => {

  const [logo, setLogo] = useState(
    school?.logo
      ? {
        id: 1,
        name: school.name,
        size: "auto",
        type: "image",
        thumbnail: school.logo,
      }
      : null
  );
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [schoolName, setSchoolName] = useState(school?.name || "");


  const removeLogo = () => setLogo(null);

  const handleUpdateSchool = () => {

    console.log("Updated school:", { name: schoolName, logo: logo?.thumbnail });
  };

  return (
    <Dialog
      open
      onClose={onClick}
      title="Edit school"
      footer={
        <>
          <Button variant="secondary" onClick={onClick}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateSchool}>
            Update
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <TextField
          label="School name"
          type="text"
          value={schoolName}
          onChange={(e) => setSchoolName(e.target.value)}
          placeholder="Enter name"
        />

        {logo ? (
          <div
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink-900/[0.12] bg-white/60 p-3 shadow-card"
            onClick={() => setIsLogoModalOpen(true)}
          >
            <div className="flex min-w-0 items-center gap-3">
              <img src={logo.thumbnail} alt="logo" className="h-12 w-12 rounded-lg bg-ink-100 object-cover" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{logo.name}</p>
                <p className="text-xs text-ink-500">{logo.size}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Remove logo"
              className="hover:!bg-red-50 hover:!text-red-600"
              onClick={(e) => {
                e.stopPropagation();
                removeLogo();
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-ink-200 bg-white/40 px-6 py-8 text-center">
            <Upload className="mb-3 h-8 w-8 text-ink-400" />
            <h4 className="text-sm font-semibold text-ink">Upload school logo</h4>
            <p className="mb-4 mt-1 text-xs text-ink-500">Or click to browse files · Max 50MB per file</p>
            <Button variant="secondary" onClick={() => setIsLogoModalOpen(true)}>
              <Upload className="h-4 w-4" />
              Choose file
            </Button>
          </div>
        )}

        {isLogoModalOpen && (
          <AiLogoModal
            isOpen={isLogoModalOpen}
            onClose={() => setIsLogoModalOpen(false)}
            onUseLogo={(imgSrc) => {
              setLogo({ name: "Updated_Logo.png", size: "auto", thumbnail: imgSrc });
              setIsLogoModalOpen(false);
            }}
            aiPrompt={aiPrompt}
            setAiPrompt={setAiPrompt}
          />
        )}
      </div>
    </Dialog>
  );
};

export default EditSchoolModal;