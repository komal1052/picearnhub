"use client";

import { useState } from "react";
import { Megaphone, Receipt, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate } from "@/lib/formatters";

interface NoticesSidebarProps {
  announcements: any[];
  proofs: any[];
  onViewProof: (proof: any) => void;
  onViewAllNotices: () => void;
}

export default function NoticesSidebar({
  announcements,
  proofs,
  onViewProof,
  onViewAllNotices,
}: NoticesSidebarProps) {
  const { lang, dict } = useLanguage();
  const [tab, setTab] = useState<"NOTICES" | "PROOFS">("NOTICES");

  return (
    <div className="rounded-3xl bg-white border border-brand-border p-4 sm:p-5 shadow-sm flex flex-col">
      <div className="space-y-2.5">
        {/* Header Tabs + LIVE indicator */}
        <div className="flex items-center justify-between border-b border-brand-border pb-3 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setTab("NOTICES")}
              className={`text-xs font-bold pb-1.5 -mb-3.5 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                tab === "NOTICES"
                  ? "text-brand-purple border-b-2 border-brand-purple"
                  : "text-brand-muted hover:text-brand-text"
              }`}
            >
              <Megaphone className="w-3.5 h-3.5 shrink-0" />
              <span>{dict.sidebar.tabNotices}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab("PROOFS")}
              className={`text-xs font-bold pb-1.5 -mb-3.5 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                tab === "PROOFS"
                  ? "text-brand-green border-b-2 border-brand-green"
                  : "text-brand-muted hover:text-brand-text"
              }`}
            >
              <Receipt className="w-3.5 h-3.5 shrink-0" />
              <span>{dict.sidebar.tabProofs}</span>
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-50 text-brand-rose border border-rose-200 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-rose animate-pulse" />
            <span>{dict.sidebar.liveBadge}</span>
          </span>
        </div>

        {/* Content List */}
        {tab === "NOTICES" ? (
          <div className="space-y-2.5 pt-1">
            {announcements.length === 0 ? (
              <p className="text-xs text-brand-muted py-6 text-center">{dict.sidebar.noNotices}</p>
            ) : (
              announcements.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-2xl bg-brand-bg/70 hover:bg-brand-lavender/50 border border-brand-border/60 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-lavender text-brand-purple">
                      {item.createdAt ? formatLocalizedDate(item.createdAt, lang) : item.badgeTag || "NOTICE"}
                    </span>
                    <span className="text-[10px] font-bold text-brand-muted uppercase">
                      {item.badgeTag || "UPDATE"}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-brand-text leading-snug flex items-start gap-1">
                    <ChevronRight className="w-3.5 h-3.5 text-brand-purple shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{item.title}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1 no-scrollbar pt-1">
            {proofs.length === 0 ? (
              <p className="text-xs text-brand-muted py-6 text-center">{dict.sidebar.noProofs}</p>
            ) : (
              proofs.map((proof) => (
                <button
                  key={proof.id}
                  type="button"
                  onClick={() => onViewProof(proof)}
                  className="w-full text-left p-2.5 rounded-2xl bg-brand-bg hover:bg-emerald-50/70 border border-brand-border hover:border-brand-green/40 transition-colors flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={proof.proofImage}
                      alt={`${proof.userName} payment proof`}
                      className="w-10 h-10 rounded-xl object-cover border border-brand-border shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-brand-text truncate">{proof.userName}</div>
                      <div className="text-[10px] text-brand-muted truncate">
                        {proof.gateway} • {formatLocalizedDate(proof.createdAt, lang)}
                      </div>
                    </div>
                  </div>
                  <span className="text-brand-green font-extrabold text-xs shrink-0">{proof.amount}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="pt-2.5 mt-2.5 border-t border-brand-border text-center">
        <button
          type="button"
          onClick={onViewAllNotices}
          className="text-xs font-bold text-brand-purple hover:text-brand-deep hover:underline transition-colors"
        >
          {dict.sidebar.allNotices}
        </button>
      </div>
    </div>
  );
}
