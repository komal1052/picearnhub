"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  Wallet,
  Trophy,
  CheckCircle,
  Flame,
  Camera,
  MapPin,
  Phone,
  Eye,
  Heart,
  ArrowUpRight,
  X,
  Send,
  Edit3,
  Clock,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ProfileEditModal from "@/components/modals/ProfileEditModal";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate, formatLocalizedNumber } from "@/lib/formatters";

export default function ProfilePage() {
  const { lang, dict } = useLanguage();
  const { status, update: updateSession } = useSession();

  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Withdraw modal
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawGateway, setWithdrawGateway] = useState<"BKASH" | "NAGAD" | "ROCKET" | "SKRILL">("BKASH");
  const [accountNumber, setAccountNumber] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("2.50");
  const [withdrawStatus, setWithdrawStatus] = useState<string | null>(null);
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/user/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user?.phone) setAccountNumber(data.user.phone);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      setUser(null);
      setLoading(false);
      return;
    }
    loadProfile();
  }, [status, loadProfile]);

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parseFloat(withdrawAmount) < 2.5) {
      alert(dict.pages.profile.minWithdraw);
      return;
    }
    setWithdrawLoading(true);
    setWithdrawStatus(null);

    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(withdrawAmount),
          gateway: withdrawGateway,
          accountDetails: accountNumber,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setWithdrawStatus(
          lang === "bn"
            ? `আপনার $${withdrawAmount} উইথড্র রিকোয়েস্ট (${withdrawGateway}) সফলভাবে জমা হয়েছে! অ্যাডমিন অনুমোদনের পর পেমেন্ট পাবেন।`
            : `Your $${withdrawAmount} withdrawal request (${withdrawGateway}) has been submitted for admin review.`
        );
        await loadProfile();
        updateSession();
      } else {
        alert(data.error || dict.common.networkError);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setWithdrawLoading(false);
    }
  };

  const totalVotes =
    user?.photos?.reduce((acc: number, p: any) => acc + (p.voteCount || 0), 0) || 0;
  const blueProgressPct = Math.min(100, (totalVotes / 50) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader onOpenEditProfile={user ? () => setIsEditOpen(true) : undefined} />

      <main className="flex-1 w-full max-w-[1300px] mx-auto px-4 md:px-8 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-1.5 rounded-full border border-brand-border shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{dict.common.backToHome}</span>
        </Link>

        {loading ? (
          <div className="bg-white border border-brand-border rounded-3xl p-12 text-center text-xs font-bold text-brand-muted">
            {dict.pages.profile.loading}
          </div>
        ) : !user ? (
          <div className="bg-white border border-brand-border rounded-3xl p-10 text-center space-y-4 max-w-md mx-auto shadow-sm">
            <Camera className="w-10 h-10 text-brand-purple mx-auto" />
            <h1 className="text-lg font-black text-brand-text">{dict.pages.profile.loginPromptTitle}</h1>
            <p className="text-xs text-brand-muted leading-relaxed">{dict.pages.profile.loginPromptDesc}</p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-brand-purple hover:bg-brand-deep text-white font-bold text-xs transition-colors"
            >
              {dict.pages.profile.loginBtn}
            </Link>
          </div>
        ) : (
          <>
            {/* Profile Header Card */}
            <section className="bg-white border border-brand-border rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-sm">
              <div className="flex items-start sm:items-center gap-4">
                <div className="relative w-20 h-20 rounded-full border-2 border-brand-purple overflow-hidden bg-brand-bg flex items-center justify-center shrink-0">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name || "Avatar"} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-black text-brand-purple">
                      {(user.name || user.email || "U").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl md:text-2xl font-black text-brand-text">{user.name || "Photographer"}</h1>
                    {user.badge === "BLUE_VERIFIED" && <CheckCircle className="w-5 h-5 text-brand-blue" />}
                    {user.badge === "FIRE_CREATOR" && (
                      <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
                    )}
                    <button
                      type="button"
                      onClick={() => setIsEditOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-lavender text-brand-purple text-[11px] font-bold hover:bg-brand-purple hover:text-white transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{dict.pages.profile.editProfileBtn}</span>
                    </button>
                  </div>

                  <p className="text-xs text-brand-muted font-mono">{user.email}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-brand-muted pt-0.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                      {user.location || dict.common.bangladesh}
                    </span>
                    {user.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-brand-purple" />
                        {user.phone}
                      </span>
                    )}
                  </div>
                  {user.bio && <p className="text-xs text-brand-muted pt-1 max-w-lg leading-relaxed">{user.bio}</p>}
                </div>
              </div>

              {/* Wallet & Points Summary */}
              <div
                id="wallet"
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-brand-bg border border-brand-border p-4 rounded-2xl w-full lg:w-auto justify-between shrink-0"
              >
                <div className="space-y-0.5">
                  <span className="text-[10px] text-brand-muted uppercase font-bold block">
                    {dict.pages.profile.withdrawableBalance}
                  </span>
                  <div className="text-2xl font-black text-brand-green font-mono">
                    ${formatLocalizedNumber(Number(user.walletBalance || 0).toFixed(2), lang)} {dict.common.usd}
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-brand-muted">
                    <span>
                      {dict.pages.profile.totalPoints}{" "}
                      <b className="text-brand-text">{formatLocalizedNumber(user.pointsBalance || 0, lang)}</b>
                    </span>
                    {Number(user.pendingPayout || 0) > 0 && (
                      <span>
                        {dict.pages.profile.pendingPayout}{" "}
                        <b className="text-amber-700">
                          ${formatLocalizedNumber(Number(user.pendingPayout).toFixed(2), lang)}
                        </b>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsWithdrawOpen(true)}
                  className="px-4 py-2.5 rounded-full bg-brand-green hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <span>{dict.pages.profile.withdrawBtn}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* Verification Milestone */}
            <section className="bg-white border border-brand-border rounded-2xl p-5 space-y-2.5 shadow-sm">
              <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-brand-text">
                  <Trophy className="w-4 h-4 text-brand-gold" />
                  <span>{dict.pages.profile.milestoneTitle}</span>
                </div>
                <span className="text-brand-purple font-black">
                  {formatLocalizedNumber(totalVotes, lang)}
                  {dict.pages.profile.earnedVotesSuffix}
                </span>
              </div>

              <div className="w-full bg-brand-bg rounded-full h-2.5 overflow-hidden border border-brand-border">
                <div
                  className="bg-gradient-to-r from-brand-purple to-brand-deep h-full rounded-full transition-all duration-500"
                  style={{ width: `${blueProgressPct}%` }}
                />
              </div>

              <p className="text-[11px] text-brand-muted">
                {totalVotes >= 50
                  ? dict.pages.profile.verifiedMsg
                  : dict.pages.profile.remainingVotesMsg(formatLocalizedNumber(50 - totalVotes, lang))}
              </p>
            </section>

            {/* Uploaded Photos */}
            <section id="my-photos" className="space-y-4">
              <h2 className="text-base md:text-lg font-black text-brand-text flex items-center gap-2">
                <Camera className="w-4 h-4 text-brand-purple" />
                <span>
                  {dict.pages.profile.myPhotosTitle} ({formatLocalizedNumber(user.photos?.length || 0, lang)})
                </span>
              </h2>

              {!user.photos || user.photos.length === 0 ? (
                <div className="bg-white border border-brand-border rounded-3xl p-8 text-center space-y-3">
                  <p className="text-xs text-brand-muted">{dict.pages.profile.noPhotos}</p>
                  <Link
                    href="/?upload=1"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-brand-gold text-brand-text font-bold text-xs"
                  >
                    {dict.pages.profile.uploadFirstBtn}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {user.photos.map((photo: any) => (
                    <Link
                      key={photo.id}
                      href={`/photos/${photo.id}`}
                      className="rounded-2xl overflow-hidden bg-white border border-brand-border shadow-sm p-3 space-y-2.5 hover:border-brand-purple transition-colors"
                    >
                      <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-100">
                        <img
                          src={photo.imageUrl || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600"}
                          alt={photo.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 text-[9px] bg-black/60 text-white px-2 py-0.5 rounded font-bold">
                          {photo.category}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-brand-text truncate">{photo.title}</h4>
                        <div className="flex items-center justify-between text-[11px] text-brand-muted mt-1.5 pt-1.5 border-t border-brand-border/60">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> {formatLocalizedNumber(photo.viewCount || 0, lang)}{" "}
                            {dict.common.views}
                          </span>
                          <span className="flex items-center gap-1 text-brand-rose font-bold">
                            <Heart className="w-3.5 h-3.5 fill-brand-rose" />{" "}
                            {formatLocalizedNumber(photo.voteCount || 0, lang)} {dict.common.votes}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Wallet Transaction History */}
            <section className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-brand-border bg-brand-bg font-bold text-xs text-brand-text flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-purple" />
                <span>{dict.pages.profile.transactionsTitle}</span>
              </div>

              {!user.transactions || user.transactions.length === 0 ? (
                <div className="p-8 text-center text-xs text-brand-muted">
                  {dict.pages.profile.noTransactions}
                </div>
              ) : (
                <div className="divide-y divide-brand-border/60">
                  {user.transactions.map((trx: any) => (
                    <div key={trx.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-bold text-brand-text">
                          {trx.type} • {trx.gateway}
                        </div>
                        <div className="text-[11px] text-brand-muted">
                          {formatLocalizedDate(trx.createdAt, lang)}
                          {trx.referenceId ? ` • Ref: ${trx.referenceId}` : ""}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-black font-mono text-brand-text">
                          ${formatLocalizedNumber(Number(trx.amount).toFixed(2), lang)}
                        </div>
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            trx.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-800"
                              : trx.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {trx.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <SiteFooter />

      <ProfileEditModal
        isOpen={isEditOpen}
        user={user}
        onClose={() => setIsEditOpen(false)}
        onSaved={() => {
          setIsEditOpen(false);
          loadProfile();
          updateSession();
        }}
      />

      {isWithdrawOpen && user && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsWithdrawOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-brand-border rounded-3xl max-w-md w-full p-6 text-brand-text space-y-4 shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-brand-border pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-brand-green" />
                <h3 className="font-extrabold text-sm">{dict.pages.profile.withdrawModalTitle}</h3>
              </div>
              <button type="button" onClick={() => setIsWithdrawOpen(false)} aria-label={dict.common.close}>
                <X className="w-5 h-5 text-brand-muted" />
              </button>
            </div>

            {withdrawStatus ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-brand-green shrink-0" />
                  <span>{withdrawStatus}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWithdrawStatus(null);
                    setIsWithdrawOpen(false);
                  }}
                  className="w-full py-2 bg-brand-green text-white rounded-full text-xs font-bold"
                >
                  {dict.pages.profile.okBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-brand-bg border border-brand-border flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-brand-muted block">{dict.pages.profile.currentBalance}</span>
                    <span className="text-xl font-black text-brand-green font-mono">
                      ${formatLocalizedNumber(Number(user.walletBalance || 0).toFixed(2), lang)}
                    </span>
                  </div>
                  <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full font-bold">
                    {dict.pages.profile.minWithdraw}
                  </span>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-muted block mb-1">
                    {dict.pages.profile.selectMethod}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(["BKASH", "NAGAD", "ROCKET", "SKRILL"] as const).map((method) => (
                      <button
                        type="button"
                        key={method}
                        onClick={() => setWithdrawGateway(method)}
                        className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                          withdrawGateway === method
                            ? "bg-brand-purple text-white border-brand-purple"
                            : "bg-brand-bg border-brand-border text-brand-muted hover:text-brand-text"
                        }`}
                      >
                        {method === "BKASH"
                          ? lang === "bn"
                            ? "বিকাশ"
                            : "bKash"
                          : method === "NAGAD"
                          ? lang === "bn"
                            ? "নগদ"
                            : "Nagad"
                          : method === "ROCKET"
                          ? lang === "bn"
                            ? "রকেট"
                            : "Rocket"
                          : "Skrill"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-muted block mb-1">
                    {withdrawGateway === "SKRILL"
                      ? dict.pages.profile.skrillEmailLabel
                      : dict.pages.profile.mobileAccountLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={withdrawGateway === "SKRILL" ? "user@skrill.com" : "017XXXXXXXX"}
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs text-brand-text font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-brand-muted block mb-1">
                    {dict.pages.profile.amountLabel}
                  </label>
                  <input
                    type="number"
                    min="2.5"
                    step="0.01"
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs text-brand-text font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={withdrawLoading || Number(user.walletBalance || 0) < 2.5}
                  className="w-full py-3 rounded-full bg-brand-green hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{withdrawLoading ? dict.pages.profile.processing : dict.pages.profile.submitWithdraw}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
