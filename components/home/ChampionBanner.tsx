"use client";

import { Camera, Sparkles, Trophy } from "lucide-react";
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
      className={`group rounded-3xl p-5 bg-[#17152F] text-white shadow-lg border border-purple-500/25 flex flex-col justify-between gap-4 relative overflow-hidden ${className}`}
    >
      {/* Atmospheric photography backdrop + layered purple-gold scrim */}
      <img
        src="/uploads/rural/inani-sampan-sunset-720p.webp"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105 group-hover:scale-110 transition-transform duration-700"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#17152F]/95 via-[#3B1E9C]/85 to-[#6339DF]/75"
      />
      <div
        aria-hidden="true"
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-amber-400/25 blur-2xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-12 -left-10 w-36 h-36 rounded-full bg-fuchsia-500/20 blur-2xl pointer-events-none"
      />

      {/* Top Header */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h3 className="text-base font-black leading-snug drop-shadow-xs">
            {dict.champion.title}
          </h3>
          <p className="text-xs text-purple-100/95 leading-relaxed">
            {dict.champion.subtitle}
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
          <Trophy className="w-6 h-6 text-brand-gold stroke-[2.2]" />
        </div>
      </div>

      {/* Middle Frosted Highlight Perks */}
      <div className="relative z-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-bold text-amber-100">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold shrink-0" />
          <span className="leading-snug">{dict.champion.perk1}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-purple-100">
          <Camera className="w-3.5 h-3.5 text-purple-200 shrink-0" />
          <span className="leading-snug">{dict.champion.perk2}</span>
        </div>
      </div>

      {/* Bottom CTA */}
      <button
        type="button"
        onClick={onJoinClick}
        className="relative z-10 w-full py-2.5 px-3 rounded-full bg-gradient-to-r from-brand-gold to-amber-300 hover:from-amber-400 hover:to-brand-gold text-brand-text font-black text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95"
      >
        {dict.champion.btn}
      </button>
    </div>
  );
}
