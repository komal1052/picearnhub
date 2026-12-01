"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X, Sparkles, CheckCircle, Flame, Heart, Download, ExternalLink } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

interface PhotoLightboxModalProps {
  photo: any | null;
  onClose: () => void;
  onVote: (photo: any) => void;
  onDownload: (photo: any) => void;
  getPhotoUrl: (photo: any) => string;
}

export default function PhotoLightboxModal({
  photo,
  onClose,
  onVote,
  onDownload,
  getPhotoUrl,
}: PhotoLightboxModalProps) {
  const { lang, dict } = useLanguage();

  useEffect(() => {
    if (!photo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  const avatar = photo.user?.avatarUrl || photo.user?.image;
  const ratioLabel =
    photo.aspectRatio === "RATIO_9_16"
      ? dict.common.portrait
      : photo.aspectRatio === "RATIO_1_1"
      ? dict.common.square
      : photo.aspectRatio === "RATIO_4_5"
      ? dict.common.vertical45
      : dict.common.landscape;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-3 sm:p-6"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={dict.common.close}
        className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-5xl w-full max-h-[90vh] flex flex-col lg:flex-row overflow-hidden rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl"
      >
        <div className="relative w-full lg:w-2/3 h-[44vh] lg:h-[78vh] bg-black flex items-center justify-center p-3">
          <img
            src={getPhotoUrl(photo)}
            alt={photo.title}
            className="max-h-full max-w-full object-contain rounded-2xl"
          />
        </div>

        <div className="w-full lg:w-1/3 p-6 flex flex-col justify-between gap-5 overflow-y-auto text-white">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-zinc-900 text-brand-gold border border-zinc-800">
                {ratioLabel}
              </span>
              {photo.isAiGenerated && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-brand-purple text-white flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {dict.common.aiArt}
                </span>
              )}
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-zinc-900 text-zinc-300">
                {photo.category}
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-black text-white leading-snug">{photo.title}</h2>
              {photo.description && (
                <p className="text-xs text-zinc-300 leading-relaxed">{photo.description}</p>
              )}
            </div>

            {photo.user?.id ? (
              <Link
                href={`/creators/${photo.user.id}`}
                onClick={onClose}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 hover:border-brand-purple/60 transition-colors"
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt={photo.user?.name || "Photographer"}
                    className="w-11 h-11 rounded-full object-cover border border-brand-gold shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-brand-gold text-brand-text font-black text-base flex items-center justify-center shrink-0">
                    {(photo.user?.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                    <span className="truncate">{photo.user?.name || "Photographer"}</span>
                    {photo.user?.badge === "BLUE_VERIFIED" && (
                      <CheckCircle className="w-4 h-4 text-brand-blue shrink-0" />
                    )}
                    {photo.user?.badge === "FIRE_CREATOR" && (
                      <Flame className="w-4 h-4 text-orange-500 fill-orange-500 shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-zinc-400">
                    {photo.user?.location || dict.common.bangladesh}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={photo.user?.name || "Photographer"}
                    className="w-11 h-11 rounded-full object-cover border border-brand-gold shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-brand-gold text-brand-text font-black text-base flex items-center justify-center shrink-0">
                    {(photo.user?.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                    <span className="truncate">{photo.user?.name || "Photographer"}</span>
                  </div>
                  <span className="text-xs text-zinc-400">
                    {photo.user?.location || dict.common.bangladesh}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 font-bold block">{dict.modals.lightbox.totalVotes}</span>
                <div className="text-lg font-black text-brand-rose flex items-center justify-center gap-1 mt-0.5">
                  <Heart className="w-4 h-4 fill-brand-rose" />
                  <span>{formatLocalizedNumber(photo.voteCount || 0, lang)}</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 font-bold block">{dict.modals.lightbox.qualityTiers}</span>
                <div className="text-xs font-extrabold text-brand-gold mt-1.5 font-mono">720p • 1080p • 2K</div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => onVote(photo)}
              disabled={photo.hasVoted}
              className={`w-full py-3 rounded-full text-xs font-black flex items-center justify-center gap-2 transition-transform active:scale-95 ${
                photo.hasVoted
                  ? "bg-brand-rose/20 text-rose-300 border border-rose-500/30 cursor-default"
                  : "bg-brand-gold hover:bg-amber-400 text-brand-text"
              }`}
            >
              <Heart className="w-4 h-4 fill-current" />
              <span>{photo.hasVoted ? dict.gallery.votedBtn : dict.gallery.voteBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onDownload(photo)}
              className="w-full py-3 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs flex items-center justify-center gap-2 border border-zinc-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{dict.gallery.downloadBtnTitle}</span>
            </button>

            <Link
              href={`/photos/${photo.id}`}
              className="w-full py-2.5 rounded-full text-zinc-300 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{dict.modals.lightbox.openPage}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
