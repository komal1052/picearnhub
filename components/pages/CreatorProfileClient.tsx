"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  Eye,
  Flame,
  Heart,
  MapPin,
  Sparkles,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ShareButtons from "@/components/social/ShareButtons";
import NativeBannerSlot from "@/components/ads/NativeBannerSlot";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate, formatLocalizedNumber } from "@/lib/formatters";

export default function CreatorProfileClient({ creator }: { creator: any }) {
  const { lang, dict } = useLanguage();
  const displayName = creator.name || "Photographer";

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader activeNav="leaderboard" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-2 rounded-full border border-brand-border shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.common.backToHome}</span>
          </Link>
        </div>

        {/* Creator Hero Card */}
        <section className="bg-white border border-brand-border rounded-3xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-brand-lavender border-2 border-brand-purple/25 flex items-center justify-center shrink-0">
              {creator.avatarUrl ? (
                <img
                  src={creator.avatarUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-black text-brand-purple">
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-3xl font-black text-brand-text truncate">
                  {displayName}
                </h1>
                {creator.badge === "BLUE_VERIFIED" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[11px] font-bold">
                    <CheckCircle className="w-3.5 h-3.5 text-brand-blue" />
                    {lang === "bn" ? "ভেরিফায়েড" : "Verified"}
                  </span>
                )}
                {creator.badge === "FIRE_CREATOR" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[11px] font-bold">
                    <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                    {lang === "bn" ? "ফায়ার ক্রিয়েটর" : "Fire Creator"}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-brand-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                  {creator.location || dict.common.bangladesh}
                </span>
                <span>•</span>
                <span>
                  {lang === "bn" ? "যুক্ত হয়েছেন:" : "Joined"}{" "}
                  {formatLocalizedDate(creator.createdAt, lang)}
                </span>
              </div>

              {creator.bio && (
                <p className="text-xs md:text-sm text-brand-muted max-w-2xl leading-relaxed">
                  {creator.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="grid grid-cols-3 gap-2.5 w-full sm:w-auto">
              <div className="px-4 py-2.5 rounded-2xl bg-brand-bg border border-brand-border text-center">
                <span className="text-[10px] font-bold text-brand-muted block">
                  {lang === "bn" ? "ছবি" : "Photos"}
                </span>
                <span className="text-base font-black text-brand-text">
                  {formatLocalizedNumber(creator.photos.length, lang)}
                </span>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-100 text-center">
                <span className="text-[10px] font-bold text-rose-800 block">
                  {lang === "bn" ? "মোট ভোট" : "Votes"}
                </span>
                <span className="text-base font-black text-brand-rose">
                  {formatLocalizedNumber(creator.totalVotes, lang)}
                </span>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-brand-bg border border-brand-border text-center">
                <span className="text-[10px] font-bold text-brand-muted block">
                  {lang === "bn" ? "ভিউ" : "Views"}
                </span>
                <span className="text-base font-black text-brand-purple">
                  {formatLocalizedNumber(creator.totalViews, lang)}
                </span>
              </div>
            </div>

            <ShareButtons
              customPath={`/creators/${creator.id}`}
              customMessage={
                lang === "bn"
                  ? `📸 পিকআর্নহাবে ${displayName}-এর ফটোগ্রাফি পোর্টফোলিও দেখুন ও ভোট দিন!`
                  : `📸 View ${displayName}'s photography portfolio on PicEarnHub!`
              }
            />
          </div>
        </section>

        <NativeBannerSlot />

        {/* Creator Photos Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base md:text-lg font-black text-brand-text flex items-center gap-2">
              <Camera className="w-5 h-5 text-brand-purple" />
              <span>
                {lang === "bn"
                  ? `${displayName}-এর পোর্টফোলিও গ্যালারি`
                  : `${displayName}'s Portfolio`}
              </span>
            </h2>
            <span className="text-xs font-bold text-brand-muted">
              {formatLocalizedNumber(creator.photos.length, lang)}{" "}
              {lang === "bn" ? "টি ছবি" : "photos"}
            </span>
          </div>

          {creator.photos.length === 0 ? (
            <div className="bg-white border border-brand-border rounded-3xl p-12 text-center text-xs text-brand-muted">
              {lang === "bn"
                ? "এই ফটোগ্রাফারের এখনো কোনো অনুমোদিত ছবি নেই।"
                : "No approved photos yet from this creator."}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {creator.photos.map((photo: any) => (
                <Link
                  key={photo.id}
                  href={`/photos/${photo.id}`}
                  className="group bg-white border border-brand-border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {photo.isAiGenerated && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-brand-purple/90 text-white text-[10px] font-bold inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {dict.common.aiArt}
                      </span>
                    )}
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
                      {photo.category}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-brand-text line-clamp-1 group-hover:text-brand-purple transition-colors">
                      {photo.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-brand-muted font-semibold">
                      <span className="inline-flex items-center gap-1 text-brand-rose font-bold">
                        <Heart className="w-3.5 h-3.5 fill-brand-rose" />
                        {formatLocalizedNumber(photo.voteCount || 0, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {formatLocalizedNumber(photo.viewCount || 0, lang)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
