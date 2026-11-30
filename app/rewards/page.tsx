"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowLeft, Coins, CalendarCheck, Gift, Share2, Copy, Check, Sparkles, Zap, History } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate, formatLocalizedNumber } from "@/lib/formatters";

export default function RewardsPage() {
  const { lang, dict } = useLanguage();
  const { status, update: updateSession } = useSession();

  const [user, setUser] = useState<any | null>(null);
  const [claimed, setClaimed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pointsOverride, setPointsOverride] = useState<number | undefined>(undefined);

  const loadRewards = useCallback(async () => {
    try {
      const res = await fetch("/api/user/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user?.lastDailyCheckin) {
          const diff = Date.now() - new Date(data.user.lastDailyCheckin).getTime();
          setClaimed(diff < 24 * 60 * 60 * 1000);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") loadRewards();
    else if (status === "unauthenticated") setUser(null);
  }, [status, loadRewards]);

  const [origin, setOrigin] = useState("https://picearnhub.vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const points = pointsOverride !== undefined ? pointsOverride : user?.pointsBalance ?? 0;
  const referralCode = user?.referralCode || "";
  const referralUrl = `${origin}/login${referralCode ? `?ref=${referralCode}` : ""}`;

  const handleDailyClaim = async () => {
    if (!user || claimed || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/points/daily", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setPointsOverride(data.pointsBalance);
        setClaimed(true);
        updateSession();
        loadRewards();
        alert(
          lang === "bn"
            ? "🎉 অভিনন্দন! আজকের দৈনিক +১০ পয়েন্ট বোনাস যুক্ত হয়েছে।"
            : "🎉 Daily +10 bonus points claimed!"
        );
      } else {
        alert(data.error || dict.common.networkError);
        if (res.status === 400) setClaimed(true);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader overridePointsBalance={pointsOverride} />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 space-y-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-1.5 rounded-full border border-brand-border shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.common.backToHome}</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
            <Gift className="w-4 h-4 text-brand-gold" />
            <span>{dict.pages.rewards.badge}</span>
          </div>

          <h1 className="text-2xl md:text-4xl font-black text-brand-text tracking-tight">
            {dict.pages.rewards.title}
          </h1>
          <p className="text-brand-muted text-xs md:text-sm max-w-lg mx-auto">
            {dict.pages.rewards.subtitle}
          </p>
        </div>

        {/* Balance & Daily Check-in */}
        <div className="bg-gradient-to-r from-brand-deep to-brand-purple rounded-3xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-xs text-purple-200 uppercase font-bold tracking-wider">
              {dict.pages.rewards.balanceLabel}
            </span>
            <div className="flex items-center justify-center md:justify-start gap-2.5 pt-1">
              <Coins className="w-8 h-8 text-brand-gold" />
              <span className="text-3xl md:text-5xl font-black">{formatLocalizedNumber(points, lang)}</span>
              <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full font-bold">
                {dict.pages.rewards.pointsUnit}
              </span>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={handleDailyClaim}
              disabled={claimed || loading}
              className={`px-6 py-3.5 rounded-full font-black text-xs md:text-sm flex items-center gap-2 transition-transform active:scale-95 shadow-md ${
                claimed
                  ? "bg-white/20 text-white cursor-not-allowed border border-white/20"
                  : "bg-brand-gold hover:bg-amber-400 text-brand-text"
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{claimed ? dict.pages.rewards.claimedTodayBtn : dict.pages.rewards.claimDailyBtn}</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="px-6 py-3.5 rounded-full bg-brand-gold hover:bg-amber-400 text-brand-text font-black text-xs md:text-sm flex items-center gap-2 shadow-md"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{dict.pages.rewards.loginToClaimBtn}</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Referral */}
          <div className="bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-brand-green flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-brand-text">{dict.pages.rewards.inviteTitle}</h2>
              <p className="text-xs text-brand-muted leading-relaxed">{dict.pages.rewards.inviteDesc}</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-brand-border/70">
              <label className="text-[11px] font-bold text-brand-muted block">
                {dict.pages.rewards.referralLinkLabel}
              </label>
              <div className="flex items-center gap-2 bg-brand-bg border border-brand-border rounded-2xl p-1.5 pl-3">
                <span className="text-xs text-brand-text font-mono truncate flex-1">{referralUrl}</span>
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="px-4 py-2 bg-brand-purple hover:bg-brand-deep text-white font-bold text-xs rounded-xl transition-colors shrink-0 flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? dict.pages.rewards.copiedBtn : dict.pages.rewards.copyBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Upload Bonus */}
          <div className="bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-brand-text">{dict.pages.rewards.uploadRewardTitle}</h2>
              <p className="text-xs text-brand-muted leading-relaxed">{dict.pages.rewards.uploadRewardDesc}</p>
            </div>

            <div className="pt-2 border-t border-brand-border/70">
              <Link
                href="/?upload=1"
                className="w-full py-2.5 rounded-2xl bg-brand-lavender hover:bg-brand-purple hover:text-white text-brand-purple font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <span>{dict.pages.rewards.goUploadBtn}</span>
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </Link>
            </div>
          </div>
        </div>

        {/* Points Usage Guide */}
        <div className="bg-white border border-brand-border rounded-3xl p-6 md:p-8 space-y-5 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-brand-border pb-3">
            <Zap className="w-5 h-5 text-brand-gold" />
            <h2 className="text-base font-bold text-brand-text">{dict.pages.rewards.usageTitle}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-brand-bg border border-brand-border space-y-1.5 text-center">
              <span className="text-xs font-bold text-brand-purple">{dict.pages.rewards.skipVoteTitle}</span>
              <div className="text-xl font-black text-brand-text">{dict.pages.rewards.skipVoteCost}</div>
              <p className="text-[11px] text-brand-muted">{dict.pages.rewards.skipVoteDesc}</p>
            </div>

            <div className="p-4 rounded-2xl bg-brand-bg border border-brand-border space-y-1.5 text-center">
              <span className="text-xs font-bold text-brand-blue">{dict.pages.rewards.hdDownloadTitle}</span>
              <div className="text-xl font-black text-brand-text">{dict.pages.rewards.hdDownloadCost}</div>
              <p className="text-[11px] text-brand-muted">{dict.pages.rewards.hdDownloadDesc}</p>
            </div>

            <div className="p-4 rounded-2xl bg-brand-bg border border-brand-border space-y-1.5 text-center">
              <span className="text-xs font-bold text-amber-600">{dict.pages.rewards.uhdDownloadTitle}</span>
              <div className="text-xl font-black text-brand-text">{dict.pages.rewards.uhdDownloadCost}</div>
              <p className="text-[11px] text-brand-muted">{dict.pages.rewards.uhdDownloadDesc}</p>
            </div>
          </div>
        </div>

        {/* Point Transactions Ledger */}
        {user?.pointTransactions && user.pointTransactions.length > 0 && (
          <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-brand-border bg-brand-bg font-bold text-xs text-brand-text flex items-center gap-2">
              <History className="w-4 h-4 text-brand-purple" />
              <span>{dict.pages.rewards.historyTitle}</span>
            </div>
            <div className="divide-y divide-brand-border/60">
              {user.pointTransactions.map((pt: any) => (
                <div key={pt.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-brand-text">{pt.description || pt.reason}</div>
                    <div className="text-[11px] text-brand-muted">{formatLocalizedDate(pt.createdAt, lang)}</div>
                  </div>
                  <span
                    className={`font-black font-mono ${
                      pt.amount >= 0 ? "text-brand-green" : "text-brand-rose"
                    }`}
                  >
                    {pt.amount >= 0 ? "+" : ""}
                    {formatLocalizedNumber(pt.amount, lang)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
