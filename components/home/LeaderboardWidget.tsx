"use client";

import Link from "next/link";
import { Trophy, CheckCircle, Flame, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

interface LeaderboardWidgetProps {
  creators: any[];
}

export default function LeaderboardWidget({ creators }: LeaderboardWidgetProps) {
  const { lang, dict } = useLanguage();

  return (
    <div id="leaderboard-section" className="bg-white p-5 rounded-3xl border border-brand-border shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-brand-border pb-3 gap-2">
        <h2 className="text-sm font-black text-brand-text flex items-center gap-2">
          <Trophy className="w-4 h-4 text-brand-gold shrink-0" />
          <span>{dict.leaderboard.title}</span>
        </h2>
        <Link
          href="/leaderboard"
          className="text-[11px] font-bold text-brand-purple hover:text-brand-deep hover:underline inline-flex items-center gap-1 shrink-0"
        >
          <span>{dict.leaderboard.viewAll}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {creators.length === 0 ? (
        <p className="text-xs text-brand-muted py-4 text-center">{dict.leaderboard.empty}</p>
      ) : (
        <div className="space-y-3">
          {creators.slice(0, 5).map((creator, index) => (
            <div key={creator.id || index} className="flex items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-extrabold text-[11px] shrink-0 ${
                    index === 0
                      ? "bg-brand-gold text-brand-text"
                      : index === 1
                      ? "bg-slate-200 text-slate-700"
                      : index === 2
                      ? "bg-amber-100 text-amber-900"
                      : "bg-brand-bg text-brand-muted"
                  }`}
                >
                  {formatLocalizedNumber(index + 1, lang)}
                </span>

                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.name}
                    className="w-8 h-8 rounded-full object-cover border border-brand-border shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-brand-lavender font-bold text-xs flex items-center justify-center text-brand-purple shrink-0">
                    {(creator.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex items-center gap-1 font-bold text-brand-text min-w-0">
                  <span className="truncate">{creator.name}</span>
                  {creator.badge === "BLUE_VERIFIED" && (
                    <CheckCircle className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                  )}
                  {creator.badge === "FIRE_CREATOR" && (
                    <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500 shrink-0" />
                  )}
                </div>
              </div>

              <span className="font-extrabold text-brand-purple shrink-0">
                {formatLocalizedNumber(creator.votes || 0, lang)} {dict.leaderboard.votesSuffix}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
