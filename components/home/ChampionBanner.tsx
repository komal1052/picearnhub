"use client";

import { Trophy } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface ChampionBannerProps {
  onJoinClick: () => void;
  className?: string;
}

export default function ChampionBanner({
  onJoinClick,
  className = "",
}: ChampionBannerProps) {
  const { dict } = useLanguage();

  return (
    <div
      className={`rounded-3xl p-5 bg-gradient-to-br from-brand-deep via-brand-purple to-indigo-700 text-white shadow-md flex flex-col justify-between gap-4 relative overflow-hidden ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h3 className="text-base font-black leading-snug">{dict.champion.title}</h3>
          <p className="text-xs text-purple-100 leading-relaxed">{dict.champion.subtitle}</p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
          <Trophy className="w-6 h-6 text-brand-gold stroke-[2.2]" />
        </div>
      </div>

      <button
        type="button"
        onClick={onJoinClick}
        className="w-full py-2.5 px-3 rounded-full bg-brand-gold hover:bg-amber-400 text-brand-text font-black text-xs shadow-sm transition-transform active:scale-95"
      >
        {dict.champion.btn}
      </button>
    </div>
  );
}
