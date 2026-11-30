"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, X, CheckCircle2, Coins } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

interface VotingGateModalProps {
  photo: any | null;
  pointsBalance: number;
  onClose: () => void;
  onTriggerAdLink: () => void;
  onConfirmVote: (photo: any, skipWithPoints: boolean) => Promise<void>;
}

export default function VotingGateModal({
  photo,
  pointsBalance,
  onClose,
  onTriggerAdLink,
  onConfirmVote,
}: VotingGateModalProps) {
  const { lang, dict } = useLanguage();
  const [countdown, setCountdown] = useState(6);
  const [canConfirm, setCanConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!photo) return;
    setCountdown(6);
    setCanConfirm(false);
    setSubmitting(false);
    onTriggerAdLink();

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanConfirm(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [photo]);

  useEffect(() => {
    if (!photo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  const submitVote = async (skipWithPoints: boolean) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onConfirmVote(photo, skipWithPoints);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.modals.votingGate.heading}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-brand-border rounded-3xl max-w-md w-full p-6 text-brand-text space-y-4 shadow-2xl text-center"
      >
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-purple" />
            <span className="font-bold text-xs text-brand-purple">{dict.modals.votingGate.heading}</span>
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

        <div className="space-y-1">
          <h3 className="font-bold text-sm text-brand-text">{dict.modals.votingGate.subheading}</h3>
          <p className="text-xs text-brand-muted">{dict.modals.votingGate.targetText(photo.title)}</p>
        </div>

        <div className="my-2 flex justify-center">
          <AdSlot zoneId="32346376" width={300} height={250} />
        </div>

        <div className="space-y-2.5">
          {canConfirm ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitVote(false)}
              className="w-full py-3 rounded-full bg-brand-green hover:bg-emerald-600 disabled:opacity-50 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{dict.modals.votingGate.confirmBtn}</span>
            </button>
          ) : (
            <div className="w-full py-3 rounded-full bg-brand-bg border border-brand-border text-brand-muted font-bold text-xs flex items-center justify-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-brand-purple animate-ping" />
              <span>{dict.modals.votingGate.waiting(formatLocalizedNumber(countdown, lang))}</span>
            </div>
          )}

          <div className="pt-2.5 border-t border-brand-border flex items-center justify-between text-xs gap-2">
            <span className="text-brand-muted flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-brand-gold" />
              <span>{dict.modals.votingGate.balanceText(formatLocalizedNumber(pointsBalance, lang))}</span>
            </span>
            <button
              type="button"
              disabled={submitting || pointsBalance < 2}
              onClick={() => submitVote(true)}
              className="text-brand-purple hover:underline font-bold disabled:opacity-40"
            >
              {dict.modals.votingGate.skipWithPoints}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
