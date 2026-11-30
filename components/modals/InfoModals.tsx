"use client";

import { useEffect } from "react";
import { X, Megaphone, Receipt } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { PHOTO_CATEGORIES } from "@/lib/categories";
import { formatLocalizedDate } from "@/lib/formatters";

export function ProofLightboxModal({
  proof,
  onClose,
}: {
  proof: any | null;
  onClose: () => void;
}) {
  const { dict } = useLanguage();

  useEffect(() => {
    if (!proof) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [proof, onClose]);

  if (!proof) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.modals.proofHeading}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-sm w-full p-5 text-white space-y-4 shadow-2xl"
      >
        <div className="flex justify-between items-center border-b border-zinc-800 pb-2.5">
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
            <Receipt className="w-4 h-4" />
            <span>{dict.modals.proofHeading}</span>
          </span>
          <button type="button" onClick={onClose} aria-label={dict.common.close} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-black flex items-center justify-center max-h-[65vh]">
          <img src={proof.proofImage} alt={proof.userName} className="max-h-[60vh] object-contain w-full" />
        </div>

        <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 flex justify-between items-center text-xs">
          <div>
            <div className="font-bold text-white">{proof.userName}</div>
            <div className="text-[10px] text-zinc-400 font-mono">
              {proof.gateway} {proof.trxId ? `• ${proof.trxId}` : ""}
            </div>
          </div>
          <div className="font-extrabold text-emerald-400 text-sm">{proof.amount}</div>
        </div>
      </div>
    </div>
  );
}

export function NoticesModal({
  isOpen,
  announcements,
  onClose,
}: {
  isOpen: boolean;
  announcements: any[];
  onClose: () => void;
}) {
  const { lang, dict } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.sidebar.allNoticesTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-brand-border rounded-3xl max-w-lg w-full p-6 text-brand-text space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-brand-purple" />
            <span>{dict.sidebar.allNoticesTitle}</span>
          </h3>
          <button type="button" onClick={onClose} aria-label={dict.common.close} className="text-brand-muted hover:text-brand-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {announcements.length === 0 ? (
            <p className="text-xs text-brand-muted text-center py-6">{dict.sidebar.noNotices}</p>
          ) : (
            announcements.map((a) => (
              <div key={a.id} className="p-3.5 rounded-2xl bg-brand-bg border border-brand-border space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-extrabold px-2 py-0.5 rounded-full bg-brand-lavender text-brand-purple">
                    {a.badgeTag || "NOTICE"}
                  </span>
                  <span className="text-brand-muted">{formatLocalizedDate(a.createdAt, lang)}</span>
                </div>
                <h4 className="text-xs font-bold text-brand-text">{a.title}</h4>
                {a.content && a.content !== a.title && (
                  <p className="text-[11px] text-brand-muted leading-relaxed">{a.content}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function AllCategoriesModal({
  isOpen,
  selectedCategory,
  onSelectCategory,
  onClose,
}: {
  isOpen: boolean;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onClose: () => void;
}) {
  const { dict } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.discovery.allCategoriesTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-brand-border rounded-3xl max-w-2xl w-full p-6 text-brand-text space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <h3 className="font-extrabold text-sm">{dict.discovery.allCategoriesTitle}</h3>
          <button type="button" onClick={onClose} aria-label={dict.common.close} className="text-brand-muted hover:text-brand-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onSelectCategory("ALL");
              onClose();
            }}
            className={`p-3 rounded-2xl border text-left text-xs font-bold transition-colors ${
              selectedCategory === "ALL"
                ? "bg-brand-purple text-white border-brand-purple"
                : "bg-brand-bg border-brand-border hover:border-brand-purple"
            }`}
          >
            {dict.discovery.cats.all}
          </button>

          {PHOTO_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.value);
                  onClose();
                  document.getElementById("trending-gallery")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`p-2.5 rounded-2xl border flex items-center gap-2.5 text-left transition-colors ${
                  active
                    ? "bg-brand-purple text-white border-brand-purple"
                    : "bg-brand-bg border-brand-border hover:border-brand-purple"
                }`}
              >
                <img src={cat.img} alt={dict.discovery.cats[cat.labelKey]} className="w-8 h-8 rounded-full object-cover shrink-0" />
                <span className="text-xs font-bold truncate">{dict.discovery.cats[cat.labelKey]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
