"use client";

import { useEffect, useRef, useState } from "react";
import { X, UploadCloud, Sparkles, PlusCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { PHOTO_CATEGORIES } from "@/lib/categories";

interface UploadPhotoModalProps {
  isOpen: boolean;
  contests: any[];
  initialContestId?: string;
  onClose: () => void;
  onSuccess: (photo: any, updatedPoints?: number) => void;
}

export default function UploadPhotoModal({
  isOpen,
  contests,
  initialContestId,
  onClose,
  onSuccess,
}: UploadPhotoModalProps) {
  const { dict } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Nature");
  const [contestId, setContestId] = useState(initialContestId || contests[0]?.id || "");
  const [isAi, setIsAi] = useState(false);
  const [aiModel, setAiModel] = useState("Midjourney v6");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<"RATIO_16_9" | "RATIO_9_16" | "RATIO_1_1" | "RATIO_4_5">("RATIO_16_9");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialContestId) setContestId(initialContestId);
    else if (contests[0]?.id && !contestId) setContestId(contests[0].id);
  }, [initialContestId, contests, contestId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const origW = img.width;
        const origH = img.height;
        const ratio = origW / origH;
        if (ratio < 0.72) setAspectRatio("RATIO_9_16");
        else if (ratio < 0.92) setAspectRatio("RATIO_4_5");
        else if (ratio <= 1.15) setAspectRatio("RATIO_1_1");
        else setAspectRatio("RATIO_16_9");

        const canvas = document.createElement("canvas");
        const maxDim = 1200;
        let w = origW;
        let h = origH;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, w, h);
        setImageBase64(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64) {
      setErrorMsg(dict.modals.upload.selectPrompt);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/photos/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          contestId: contestId || contests[0]?.id,
          isAiGenerated: isAi,
          aiModelUsed: isAi ? aiModel : null,
          imageBase64,
          aspectRatio,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || dict.common.networkError);
        return;
      }

      setTitle("");
      setDescription("");
      setImageBase64(null);
      onSuccess(data.photo, data.pointsBalance);
    } catch {
      setErrorMsg(dict.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.modals.upload.heading}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full p-6 text-brand-text space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto no-scrollbar border border-brand-border"
      >
        <div className="flex justify-between items-center border-b border-brand-border pb-3">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-brand-purple" />
            <h3 className="font-extrabold text-sm">{dict.modals.upload.heading}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="text-brand-muted hover:text-brand-text"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <input
              type="file"
              accept="image/*"
              ref={inputRef}
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-full border-2 border-dashed border-brand-border hover:border-brand-purple rounded-2xl p-4 text-center bg-brand-bg transition-colors"
            >
              {imageBase64 ? (
                <div className="space-y-2">
                  <img
                    src={imageBase64}
                    alt="Upload preview"
                    className="max-h-44 mx-auto rounded-xl object-contain"
                  />
                  <span className="text-[11px] text-brand-green font-bold block">
                    {dict.modals.upload.selectedReady}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 py-4">
                  <UploadCloud className="w-8 h-8 text-brand-purple" />
                  <span className="text-xs font-bold text-brand-text">
                    {dict.modals.upload.selectPrompt}
                  </span>
                  <span className="text-[10px] text-brand-muted">{dict.modals.upload.fileHint}</span>
                </div>
              )}
            </button>
          </div>

          <div>
            <label className="text-[11px] font-bold text-brand-muted block mb-1">
              {dict.modals.upload.titleLabel}
            </label>
            <input
              type="text"
              required
              placeholder={dict.modals.upload.titlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-brand-muted block mb-1">
              {dict.modals.upload.descLabel}
            </label>
            <textarea
              rows={2}
              placeholder={dict.modals.upload.descPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-brand-muted block mb-1">
                {dict.modals.upload.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple"
              >
                {PHOTO_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {dict.discovery.cats[cat.labelKey]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-brand-muted block mb-1">
                {dict.modals.upload.contestLabel}
              </label>
              <select
                value={contestId}
                onChange={(e) => setContestId(e.target.value)}
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple"
              >
                {contests.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} (${c.prizePool})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-brand-bg border border-brand-border space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAi}
                onChange={(e) => setIsAi(e.target.checked)}
                className="w-4 h-4 rounded accent-brand-purple"
              />
              <span className="text-xs font-bold text-brand-text flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
                <span>{dict.modals.upload.aiCheckbox}</span>
              </span>
            </label>

            {isAi && (
              <input
                type="text"
                placeholder={dict.modals.upload.aiInputPlaceholder}
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                className="w-full bg-white border border-brand-border rounded-lg px-2.5 py-1.5 text-xs text-brand-text focus:border-brand-purple"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-deep disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{loading ? dict.modals.upload.uploading : dict.modals.upload.submitBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
