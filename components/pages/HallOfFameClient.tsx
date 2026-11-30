"use client";

import Link from "next/link";
import { Trophy, CheckCircle, Flame, Calendar, ArrowLeft, Heart } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate, formatLocalizedNumber } from "@/lib/formatters";

export default function HallOfFameClient({ completedContests }: { completedContests: any[] }) {
  const { lang, dict } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader activeNav="hall-of-fame" />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-8 py-8 space-y-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-1.5 rounded-full border border-brand-border shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.common.backToHome}</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
            <Trophy className="w-4 h-4 text-brand-gold" />
            <span>{dict.pages.hallOfFame.badge}</span>
          </div>

          <h1 className="text-2xl md:text-4xl font-black text-brand-text tracking-tight">
            {dict.pages.hallOfFame.title}
          </h1>
          <p className="text-brand-muted text-xs md:text-sm max-w-lg mx-auto">
            {dict.pages.hallOfFame.subtitle}
          </p>
        </div>

        {completedContests.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-brand-border text-center space-y-2 shadow-sm max-w-md mx-auto">
            <Trophy className="w-10 h-10 text-brand-gold mx-auto" />
            <h3 className="text-sm font-bold text-brand-text">{dict.pages.hallOfFame.emptyTitle}</h3>
            <p className="text-xs text-brand-muted">{dict.pages.hallOfFame.emptyDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedContests.map((contest) => {
              const winnerEntry = contest.entries?.[0];
              if (!winnerEntry) return null;
              const photoUrl =
                winnerEntry.photo?.imageUrl ||
                "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1000";
              const avatar = winnerEntry.user?.avatarUrl || winnerEntry.user?.image;

              return (
                <Link
                  key={contest.id}
                  href={`/photos/${winnerEntry.photo.id}`}
                  className="bg-white border border-brand-border rounded-3xl overflow-hidden group hover:shadow-xl transition-all duration-300 flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={photoUrl}
                        alt={winnerEntry.photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 bg-brand-gold text-brand-text font-black text-xs px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>
                          ${formatLocalizedNumber(contest.prizePool, lang)} {dict.pages.hallOfFame.prizeWon}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <div>
                        <span className="text-[11px] font-bold text-brand-purple">{contest.title}</span>
                        <h3 className="text-base font-black text-brand-text mt-0.5">{winnerEntry.photo.title}</h3>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-brand-border/70">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-brand-bg border border-brand-border flex items-center justify-center shrink-0">
                            {avatar ? (
                              <img src={avatar} alt={winnerEntry.user.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-black text-xs text-brand-purple">
                                {winnerEntry.user?.name?.charAt(0) || "U"}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-brand-text truncate">{winnerEntry.user?.name}</span>
                              {winnerEntry.user?.badge === "BLUE_VERIFIED" && (
                                <CheckCircle className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                              )}
                              {winnerEntry.user?.badge === "FIRE_CREATOR" && (
                                <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500 shrink-0" />
                              )}
                            </div>
                            <span className="text-[10px] text-brand-muted">
                              {winnerEntry.user?.location || dict.common.bangladesh}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs font-black text-brand-rose flex items-center justify-end gap-1">
                            <Heart className="w-3.5 h-3.5 fill-brand-rose" />
                            <span>
                              {formatLocalizedNumber(winnerEntry.votesReceived, lang)} {dict.leaderboard.votesSuffix}
                            </span>
                          </div>
                          <div className="text-[10px] text-brand-muted flex items-center justify-end gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            <span>{formatLocalizedDate(contest.endTime, lang)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
