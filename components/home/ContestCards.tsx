"use client";

import Link from "next/link";
import { Trophy, Clock, Crown, Diamond, Users, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate, formatLocalizedNumber } from "@/lib/formatters";

interface ContestCardsProps {
  contests: any[];
  onJoinContest: (contestId: string) => void;
}

export default function ContestCards({ contests, onJoinContest }: ContestCardsProps) {
  const { lang, dict } = useLanguage();

  const c24 = contests.find((c) => c.tier === "HOURLY_24") || {
    id: "24h",
    title: lang === "bn" ? "সেরা প্রাকৃতিক ছবি প্রতিযোগিতা" : "24 Hours Nature Contest",
    prizePool: 2.5,
    endTime: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
    _count: { entries: 0 },
  };
  const c7 = contests.find((c) => c.tier === "WEEKLY_7D") || {
    id: "7d",
    title: lang === "bn" ? "বাংলার সৌন্দর্য্য কনটেস্ট" : "7 Days Beauty of Bengal Contest",
    prizePool: 5,
    endTime: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
    _count: { entries: 0 },
  };
  const c30 = contests.find((c) => c.tier === "MONTHLY_30D") || {
    id: "30d",
    title: lang === "bn" ? "বিশ্ব ভ্রমণ ফটোগ্রাফি কনটেস্ট" : "30 Days Global Travel Contest",
    prizePool: 25,
    endTime: new Date(Date.now() + 24 * 24 * 3600 * 1000).toISOString(),
    _count: { entries: 0 },
  };

  const cards = [
    {
      contest: c24,
      tierLabel: dict.contests.tier24h,
      icon: Clock,
      gradient: "from-rose-500 via-rose-600 to-pink-600 glow-rose",
      coverImg: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=500&fit=crop",
    },
    {
      contest: c7,
      tierLabel: dict.contests.tier7d,
      icon: Crown,
      gradient: "from-amber-500 via-amber-600 to-orange-500 glow-amber",
      coverImg: "https://images.unsplash.com/photo-1593351415075-3bac9f45c877?w=500&fit=crop",
    },
    {
      contest: c30,
      tierLabel: dict.contests.tier30d,
      icon: Diamond,
      gradient: "from-brand-blue via-blue-600 to-indigo-700 glow-blue",
      coverImg: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&fit=crop",
    },
  ];

  return (
    <div id="ongoing-contests" className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base md:text-lg font-black text-brand-text flex items-center gap-2">
          <Trophy className="w-5 h-5 text-brand-gold" />
          <span>{dict.contests.heading}</span>
        </h2>
        <Link
          href="/hall-of-fame"
          className="text-xs font-bold text-brand-purple hover:text-brand-deep hover:underline inline-flex items-center gap-1"
        >
          <span>{dict.contests.allContests}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(({ contest, tierLabel, icon: Icon, gradient, coverImg }) => {
          const prizeUsd = Number(contest.prizePool || 0);
          const prizeBdt = Math.round(prizeUsd * 120);
          const formattedUsd = Number.isInteger(prizeUsd)
            ? prizeUsd.toFixed(0)
            : prizeUsd.toFixed(2);
          const participants = contest._count?.entries ?? 0;
          const isUpcoming =
            contest.startTime && new Date(contest.startTime).getTime() > Date.now();

          return (
            <div
              key={contest.id}
              className={`rounded-3xl p-5 text-white bg-gradient-to-br ${gradient} shadow-md relative overflow-hidden flex flex-col justify-between min-h-[208px]`}
            >
              {/* Subtle photography backdrop */}
              <img
                src={coverImg}
                alt=""
                aria-hidden="true"
                className="absolute right-0 bottom-0 w-36 h-36 object-cover opacity-20 mix-blend-luminosity rounded-tl-full pointer-events-none"
              />

              <div className="relative z-10 space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tierLabel}</span>
                </span>

                <h3 className="text-sm font-extrabold text-white line-clamp-2 leading-snug">
                  {contest.title}
                </h3>

                <div className="text-xs font-bold text-white/95">
                  <span>{dict.contests.prize} </span>
                  <span className="text-sm font-black">
                    {lang === "bn"
                      ? `৳${formatLocalizedNumber(prizeBdt, "bn")} ${dict.common.taka}`
                      : `$${formattedUsd} ${dict.common.usd}`}
                  </span>
                </div>

                <p className="text-[10px] text-white/85">
                  {isUpcoming
                    ? lang === "bn"
                      ? `কনটেস্ট শুরু: ${formatLocalizedDate(contest.startTime, lang)}`
                      : `Starts: ${formatLocalizedDate(contest.startTime, lang)}`
                    : `${dict.contests.endsLabel} ${formatLocalizedDate(contest.endTime, lang)}`}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/20">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/90">
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {formatLocalizedNumber(participants, lang)} {dict.contests.participants}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => onJoinContest(contest.id)}
                  className="px-3.5 py-1.5 rounded-full bg-white hover:bg-brand-gold text-brand-text font-extrabold text-[11px] shadow-sm transition-colors shrink-0"
                >
                  {dict.contests.joinNow}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
