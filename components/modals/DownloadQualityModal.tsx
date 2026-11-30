"use client";

import { useEffect, useState } from "react";
import { X, Download, Sparkles, CheckCircle2, Coins } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

export type DownloadTierKey = "720P_WM" | "720P_CLEAN" | "1080P" | "2K";

interface DownloadQualityModalProps {
  photo: any | null;
  pointsBalance: number;
  isSignedIn: boolean;
  onClose: () => void;
  onTriggerAdLink: () => void;
  onExecuteDownload: (photo: any, tier: DownloadTierKey, method: "FREE" | "AD" | "POINTS") => Promise<void>;
}

const TIER_POINT_COST: Record<Exclude<DownloadTierKey, "720P_WM">, number> = {
  "720P_CLEAN": 5,
  "1080P": 10,
  "2K": 25,
};

export default function DownloadQualityModal({
  photo,
  pointsBalance,
  isSignedIn,
  onClose,
  onTriggerAdLink,
  onExecuteDownload,
}: DownloadQualityModalProps) {
  const { lang, dict } = useLanguage();
  const [selectedTier, setSelectedTier] = useState<DownloadTierKey>("720P_WM");
  const [isVerifying, setIsVerifying] = useState(false);
  const [unlockStep, setUnlockStep] = useState(1);
  const [countdown, setCountdown] = useState(6);
  const [canDownload, setCanDownload] = useState(false);

  useEffect(() => {
    if (!photo) {
      setIsVerifying(false);
      setUnlockStep(1);
      setSelectedTier("720P_WM");
    }
  }, [photo]);

  useEffect(() => {
    if (!isVerifying) return;
    setCountdown(6);
    setCanDownload(false);
    onTriggerAdLink();

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanDownload(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isVerifying, unlockStep]);

  useEffect(() => {
    if (!photo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  const tiers: {
    id: DownloadTierKey;
    title: string;
    desc: string;
    badge: string;
    badgeCls: string;
    rightLabel: string;
    rightCls: string;
    isAi?: boolean;
  }[] = [
    {
      id: "720P_WM",
      title: dict.modals.download.tier720WmTitle,
      desc: dict.modals.download.tier720WmDesc,
      badge: dict.modals.download.tier720WmTag,
      badgeCls: "bg-emerald-100 text-emerald-800",
      rightLabel: dict.modals.download.freeBadge,
      rightCls: "text-brand-green",
    },
    {
      id: "720P_CLEAN",
      title: dict.modals.download.tier720CleanTitle,
      desc: dict.modals.download.tier720CleanDesc,
      badge: dict.modals.download.tier720CleanTag,
      badgeCls: "bg-amber-100 text-amber-800",
      rightLabel: dict.modals.download.unlockBadge,
      rightCls: "text-amber-600",
    },
    {
      id: "1080P",
      title: dict.modals.download.tier1080Title,
      desc: dict.modals.download.tier1080Desc,
      badge: dict.modals.download.tier1080Tag,
      badgeCls: "bg-sky-100 text-sky-800",
      rightLabel: dict.modals.download.unlockBadge,
      rightCls: "text-brand-blue",
    },
    {
      id: "2K",
      title: dict.modals.download.tier2kTitle,
      desc: dict.modals.download.tier2kDesc,
      badge: dict.modals.download.tier2kTag,
      badgeCls: "bg-brand-lavender text-brand-purple",
      rightLabel: dict.modals.download.unlockBadge,
      rightCls: "text-brand-purple",
      isAi: true,
    },
  ];

  const requiredPts = selectedTier === "720P_WM" ? 0 : TIER_POINT_COST[selectedTier];
  const canUsePoints = isSignedIn && requiredPts > 0 && pointsBalance >= requiredPts;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.modals.download.heading}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-brand-border rounded-3xl max-w-md w-full p-6 text-brand-text space-y-4 shadow-2xl"
      >
        <div className="flex justify-between items-center border-b border-brand-border pb-3">
          <h3 className="font-extrabold text-sm">{dict.modals.download.heading}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="text-brand-muted hover:text-brand-text"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isVerifying ? (
          <div className="space-y-2.5">
            {tiers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTier(t.id)}
                className={`w-full text-left p-3 rounded-2xl border flex justify-between items-center gap-3 transition-all ${
                  selectedTier === t.id
                    ? "border-brand-purple bg-brand-lavender/50"
                    : "border-brand-border bg-brand-bg/60 hover:bg-brand-bg"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-xs text-brand-text">{t.title}</span>
                    {t.isAi ? (
                      <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
                    ) : (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${t.badgeCls}`}>
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-brand-muted mt-0.5">{t.desc}</p>
                </div>
                <span className={`font-extrabold text-xs shrink-0 ${t.rightCls}`}>{t.rightLabel}</span>
              </button>
            ))}

            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={() => {
                  if (selectedTier === "720P_WM") {
                    onExecuteDownload(photo, "720P_WM", "FREE");
                  } else {
                    setUnlockStep(1);
                    setIsVerifying(true);
                  }
                }}
                className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-deep text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>
                  {selectedTier === "720P_WM"
                    ? dict.modals.download.downloadFreeBtn
                    : dict.modals.download.proceedUnlockBtn(selectedTier)}
                </span>
              </button>

              {selectedTier !== "720P_WM" && (
                <button
                  type="button"
                  disabled={!canUsePoints}
                  onClick={() => onExecuteDownload(photo, selectedTier, "POINTS")}
                  className="w-full py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-45 text-brand-text font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Coins className="w-3.5 h-3.5 text-brand-gold" />
                  <span>
                    {dict.modals.download.unlockWithPointsBtn(formatLocalizedNumber(requiredPts, lang))}
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-center">
            <span className="text-xs text-brand-purple font-bold block">
              {dict.modals.download.stepVerification(
                formatLocalizedNumber(unlockStep, lang),
                formatLocalizedNumber(selectedTier === "2K" ? 2 : 1, lang)
              )}
            </span>

            <div className="my-2 flex justify-center">
              <AdSlot zoneId="32346376" width={300} height={250} />
            </div>

            {canDownload ? (
              <button
                type="button"
                onClick={() => {
                  if (selectedTier === "2K" && unlockStep === 1) {
                    setUnlockStep(2);
                  } else {
                    onExecuteDownload(photo, selectedTier, "AD");
                  }
                }}
                className="w-full py-3 rounded-full bg-brand-green hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {selectedTier === "2K" && unlockStep === 1
                    ? dict.modals.download.continueStep2
                    : dict.modals.download.downloadNow}
                </span>
              </button>
            ) : (
              <div className="w-full py-3 rounded-full bg-brand-bg border border-brand-border text-brand-muted font-bold text-xs flex items-center justify-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-brand-purple animate-ping" />
                <span>{dict.modals.download.waitingSponsor(formatLocalizedNumber(countdown, lang))}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
