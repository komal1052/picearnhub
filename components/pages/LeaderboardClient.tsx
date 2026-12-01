"use client";

import Link from "next/link";
import { Trophy, CheckCircle, Flame, Heart, ArrowLeft, Crown } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

export default function LeaderboardClient({ creators }: { creators: any[] }) {
  const { lang, dict } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader activeNav="leaderboard" />

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-8 py-8 space-y-8">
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
            <span>{dict.pages.leaderboard.badge}</span>
          </div>

          <h1 className="text-2xl md:text-4xl font-black text-brand-text tracking-tight">
            {dict.pages.leaderboard.title}
          </h1>
          <p className="text-brand-muted text-xs md:text-sm max-w-lg mx-auto">
            {dict.pages.leaderboard.subtitle}
          </p>
        </div>

        {creators.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-4">
            {/* 2nd Place */}
            <div className="bg-white border border-brand-border rounded-3xl p-6 text-center space-y-3 shadow-sm order-2 md:order-1">
              <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-black text-sm flex items-center justify-center mx-auto">
                {formatLocalizedNumber(2, lang)}
              </span>
              <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-300 mx-auto">
                {creators[1].avatarUrl ? (
                  <img src={creators[1].avatarUrl} alt={creators[1].name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-200 font-black text-xl flex items-center justify-center text-slate-700">
                    {creators[1].name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <Link href={`/creators/${creators[1].id}`} className="hover:text-brand-purple transition-colors">
                  <h3 className="font-bold text-sm text-brand-text">{creators[1].name}</h3>
                </Link>
                <span className="text-[11px] text-brand-muted">{creators[1].location}</span>
              </div>
              <div className="text-sm font-black text-brand-purple flex items-center justify-center gap-1">
                <Heart className="w-4 h-4 fill-brand-rose text-brand-rose" />
                <span>
                  {formatLocalizedNumber(creators[1].totalVotes, lang)} {dict.leaderboard.votesSuffix}
                </span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="bg-gradient-to-b from-amber-50 to-white border-2 border-amber-300 rounded-3xl p-6 md:p-8 text-center space-y-3 shadow-md order-1 md:order-2 relative md:-top-3">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-gold text-brand-text font-black text-[10px] px-3.5 py-1 rounded-full shadow-sm flex items-center gap-1 whitespace-nowrap">
                <Crown className="w-3.5 h-3.5" />
                <span>{dict.pages.leaderboard.championBadge}</span>
              </div>
              <div className="w-20 h-20 rounded-full overflow-hidden bg-white border-4 border-brand-gold mx-auto shadow-sm">
                {creators[0].avatarUrl ? (
                  <img src={creators[0].avatarUrl} alt={creators[0].name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-brand-gold font-black text-2xl flex items-center justify-center text-brand-text">
                    {creators[0].name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <Link href={`/creators/${creators[0].id}`} className="hover:text-brand-purple transition-colors">
                  <h2 className="font-black text-base text-brand-text">{creators[0].name}</h2>
                </Link>
                <span className="text-[11px] text-brand-muted">{creators[0].location}</span>
              </div>
              <div className="text-base font-black text-brand-rose flex items-center justify-center gap-1">
                <Heart className="w-5 h-5 fill-brand-rose" />
                <span>
                  {formatLocalizedNumber(creators[0].totalVotes, lang)} {dict.leaderboard.votesSuffix}
                </span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="bg-white border border-brand-border rounded-3xl p-6 text-center space-y-3 shadow-sm order-3">
              <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 font-black text-sm flex items-center justify-center mx-auto">
                {formatLocalizedNumber(3, lang)}
              </span>
              <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border-2 border-amber-200 mx-auto">
                {creators[2].avatarUrl ? (
                  <img src={creators[2].avatarUrl} alt={creators[2].name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-amber-100 font-black text-xl flex items-center justify-center text-amber-900">
                    {creators[2].name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <Link href={`/creators/${creators[2].id}`} className="hover:text-brand-purple transition-colors">
                  <h3 className="font-bold text-sm text-brand-text">{creators[2].name}</h3>
                </Link>
                <span className="text-[11px] text-brand-muted">{creators[2].location}</span>
              </div>
              <div className="text-sm font-black text-brand-purple flex items-center justify-center gap-1">
                <Heart className="w-4 h-4 fill-brand-rose text-brand-rose" />
                <span>
                  {formatLocalizedNumber(creators[2].totalVotes, lang)} {dict.leaderboard.votesSuffix}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-brand-border bg-brand-bg font-bold text-xs text-brand-muted">
            {dict.pages.leaderboard.listTitle}
          </div>
          <div className="divide-y divide-brand-border/60">
            {creators.map((creator, index) => (
              <Link
                key={creator.id}
                href={`/creators/${creator.id}`}
                className="p-4 flex items-center justify-between gap-4 hover:bg-brand-bg/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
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

                  <div className="w-10 h-10 rounded-full overflow-hidden bg-brand-bg border border-brand-border flex items-center justify-center shrink-0">
                    {creator.avatarUrl ? (
                      <img src={creator.avatarUrl} alt={creator.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-sm text-brand-purple">{creator.name.charAt(0)}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-bold text-sm text-brand-text">
                      <span className="truncate">{creator.name}</span>
                      {creator.badge === "BLUE_VERIFIED" && <CheckCircle className="w-4 h-4 text-brand-blue shrink-0" />}
                      {creator.badge === "FIRE_CREATOR" && (
                        <Flame className="w-4 h-4 text-orange-500 fill-orange-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-brand-muted">
                      {creator.location} • {formatLocalizedNumber(creator.totalPhotos, lang)}
                      {dict.pages.leaderboard.photosSubmitted}
                    </div>
                  </div>
                </div>

                <div className="text-sm font-black text-brand-purple shrink-0">
                  {formatLocalizedNumber(creator.totalVotes, lang)} {dict.leaderboard.votesSuffix}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
