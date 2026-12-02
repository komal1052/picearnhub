"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Layers,
  Wallet,
  Megaphone,
  CheckCircle,
  XCircle,
  Send,
  ArrowLeft,
  Image as ImageIcon,
  UploadCloud,
  Trophy,
  PlusCircle,
  Calendar,
  Sparkles,
  ShieldAlert,
  Camera,
  Users,
  Trash2,
  Activity,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import AdminTrafficPanel from "@/components/admin/AdminTrafficPanel";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedDate, formatLocalizedNumber } from "@/lib/formatters";

export default function AdminDashboard() {
  const { lang, dict } = useLanguage();
  const { data: session, status } = useSession();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  const [activeTab, setActiveTab] = useState<
    "CONTESTS" | "PHOTOS" | "USERS" | "PAYOUTS" | "NOTICES" | "PROOFS" | "TRAFFIC"
  >("CONTESTS");

  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeTag, setNoticeTag] = useState("PAYOUT");
  const [noticeStatus, setNoticeStatus] = useState<string | null>(null);
  const [loadingNotice, setLoadingNotice] = useState(false);

  const [proofUser, setProofUser] = useState("");
  const [proofAmount, setProofAmount] = useState("৳৫০০");
  const [proofGateway, setProofGateway] = useState("BKASH");
  const [proofTrx, setProofTrx] = useState("");
  const [proofImageBase64, setProofImageBase64] = useState<string | null>(null);
  const [proofStatus, setProofStatus] = useState<string | null>(null);
  const [proofLoading, setProofLoading] = useState(false);

  const [contestTitle, setContestTitle] = useState("");
  const [contestTier, setContestTier] = useState<"HOURLY_24" | "WEEKLY_7D" | "MONTHLY_30D">("HOURLY_24");
  const [contestPrize, setContestPrize] = useState("5.00");
  const [contestAllowAi, setContestAllowAi] = useState(true);
  const [contestStatus, setContestStatus] = useState<string | null>(null);
  const [contestLoading, setContestLoading] = useState(false);
  const [activeContests, setActiveContests] = useState<any[]>([]);

  const [payouts, setPayouts] = useState<any[]>([]);
  const [adminPhotos, setAdminPhotos] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);

  const loadContests = useCallback(() => {
    fetch("/api/admin/contests")
      .then((res) => res.json())
      .then((data) => {
        if (data.contests) setActiveContests(data.contests);
      })
      .catch(() => {});
  }, []);

  const loadPayouts = useCallback(() => {
    fetch("/api/admin/payouts")
      .then((res) => (res.ok ? res.json() : { payouts: [] }))
      .then((data) => {
        if (data.payouts) setPayouts(data.payouts);
      })
      .catch(() => {});
  }, []);

  const loadPhotos = useCallback(() => {
    fetch("/api/admin/photos")
      .then((res) => (res.ok ? res.json() : { photos: [] }))
      .then((data) => {
        if (data.photos) setAdminPhotos(data.photos);
      })
      .catch(() => {});
  }, []);

  const loadUsers = useCallback(() => {
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data) => {
        if (data.users) setAdminUsers(data.users);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadContests();
      loadPayouts();
      loadPhotos();
      loadUsers();
    }
  }, [isAdmin, loadContests, loadPayouts, loadPhotos, loadUsers]);

  const handlePhotoStatus = async (photoId: string, nextStatus: "APPROVED" | "REJECTED" | "FLAGGED") => {
    try {
      const res = await fetch("/api/admin/photos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId, status: nextStatus }),
      });
      if (res.ok) loadPhotos();
    } catch {
      alert(dict.common.networkError);
    }
  };

  const handlePhotoDelete = async (photoId: string) => {
    if (!confirm("Delete this photo permanently?")) return;
    try {
      const res = await fetch(`/api/admin/photos?photoId=${encodeURIComponent(photoId)}`, {
        method: "DELETE",
      });
      if (res.ok) loadPhotos();
    } catch {
      alert(dict.common.networkError);
    }
  };

  const handleUserBadgeChange = async (userId: string, badge: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, badge }),
      });
      if (res.ok) loadUsers();
    } catch {
      alert(dict.common.networkError);
    }
  };

  const handlePayoutAction = async (trxId: string, action: "APPROVE" | "REJECT") => {
    let refId = "MANUAL_DISBURSED";
    if (action === "APPROVE") {
      const input = prompt("bKash / Nagad TrxID:");
      if (input) refId = input;
    }

    try {
      const res = await fetch("/api/admin/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: trxId, action, referenceId: refId }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || dict.common.networkError);
        return;
      }
      loadPayouts();
      alert(action === "APPROVE" ? `Approved! TrxID: ${refId}` : "Rejected & refunded to user wallet.");
    } catch {
      alert(dict.common.networkError);
    }
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingNotice(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: noticeTitle, badgeTag: noticeTag }),
      });
      if (res.ok) {
        setNoticeStatus("নোটিশটি সফলভাবে লাইভ সাইডবারে যুক্ত হয়েছে!");
        setNoticeTitle("");
        setTimeout(() => setNoticeStatus(null), 3000);
      } else {
        const data = await res.json();
        alert(data.error || dict.common.networkError);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setLoadingNotice(false);
    }
  };

  const handleProofImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, w, h);
        setProofImageBase64(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handlePostProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofImageBase64) {
      alert("Screenshot required.");
      return;
    }
    setProofLoading(true);
    try {
      const res = await fetch("/api/admin/proofs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: proofUser,
          amount: proofAmount,
          gateway: proofGateway,
          trxId: proofTrx,
          proofImage: proofImageBase64,
        }),
      });
      if (res.ok) {
        setProofStatus("পেমেন্ট প্রুফ সফলভাবে সাইডবারে প্রকাশিত হয়েছে!");
        setProofUser("");
        setProofTrx("");
        setProofImageBase64(null);
        setTimeout(() => setProofStatus(null), 4000);
      } else {
        const data = await res.json();
        alert(data.error || dict.common.networkError);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setProofLoading(false);
    }
  };

  const handleCreateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    setContestLoading(true);
    try {
      const res = await fetch("/api/admin/contests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: contestTitle,
          tier: contestTier,
          prizePool: contestPrize,
          allowAi: contestAllowAi,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setContestStatus("নতুন কনটেস্ট সফলভাবে চালু হয়েছে!");
        setContestTitle("");
        loadContests();
        setTimeout(() => setContestStatus(null), 4000);
      } else {
        alert(data.error || dict.common.networkError);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setContestLoading(false);
    }
  };

  const handleResolveContest = async (contestId: string, title: string) => {
    if (
      !window.confirm(
        lang === "bn"
          ? `"${title}" কনটেস্টের বর্তমান সর্বোচ্চ ভোটপ্রাপ্ত বিজয়ী ঘোষণা ও নতুন সাইকেল চালু করবেন?`
          : `Resolve "${title}", award the top-voted creator, and launch the next cycle?`
      )
    ) {
      return;
    }

    setContestLoading(true);
    try {
      const res = await fetch("/api/admin/contests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contestId }),
      });
      const data = await res.json();
      if (res.ok) {
        const winnerLabel = data.outcome?.winnerName
          ? `${data.outcome.winnerName} (${data.outcome.votes} votes)`
          : lang === "bn"
          ? "কোনো এন্ট্রি ছিল না, পরের সাইকেল চালু হয়েছে"
          : "No entries; next cycle started";
        setContestStatus(
          lang === "bn"
            ? `কনটেস্ট সম্পন্ন হয়েছে! বিজয়ী: ${winnerLabel}`
            : `Contest resolved! Winner: ${winnerLabel}`
        );
        loadContests();
        setTimeout(() => setContestStatus(null), 5000);
      } else {
        alert(data.error || dict.common.networkError);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setContestLoading(false);
    }
  };

  const pendingPayouts = payouts.filter((p) => p.status === "PENDING");
  const totalPendingAmount = pendingPayouts.reduce((a, b) => a + parseFloat(b.amount || "0"), 0);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-8 py-8 space-y-6">
        {status === "loading" ? (
          <div className="bg-white border border-brand-border rounded-3xl p-12 text-center text-xs font-bold text-brand-muted">
            {dict.common.loading}
          </div>
        ) : !isAdmin ? (
          <div className="bg-white border border-brand-border rounded-3xl p-10 text-center space-y-4 max-w-md mx-auto shadow-sm">
            <ShieldAlert className="w-10 h-10 text-brand-rose mx-auto" />
            <h1 className="text-lg font-black text-brand-text">{dict.pages.admin.accessDeniedTitle}</h1>
            <p className="text-xs text-brand-muted leading-relaxed">{dict.pages.admin.accessDeniedDesc}</p>
            <div className="flex items-center justify-center gap-3">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full bg-brand-purple text-white text-xs font-bold"
              >
                {dict.header.signIn}
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-full bg-brand-bg border border-brand-border text-brand-text text-xs font-bold"
              >
                {dict.common.backToHome}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-brand-border shadow-sm">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{dict.common.backToHome}</span>
                </Link>
                <h1 className="text-xl md:text-2xl font-black text-brand-text flex items-center gap-2">
                  <Layers className="text-brand-purple w-6 h-6" />
                  <span>{dict.pages.admin.title}</span>
                </h1>
                <p className="text-xs text-brand-muted mt-0.5">{dict.pages.admin.subtitle}</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 px-5 py-3 rounded-2xl text-center shrink-0">
                <span className="text-[10px] text-amber-800 uppercase font-black block">
                  {dict.pages.admin.pendingPayouts}
                </span>
                <span className="text-lg md:text-xl font-black text-amber-900 font-mono">
                  ${formatLocalizedNumber(totalPendingAmount.toFixed(2), lang)} USD
                </span>
              </div>
            </div>

            <div className="flex gap-2 border-b border-brand-border pb-3 overflow-x-auto no-scrollbar">
              {[
                { id: "CONTESTS" as const, label: dict.pages.admin.tabContests, icon: Trophy },
                {
                  id: "PHOTOS" as const,
                  label: `${dict.pages.admin.tabPhotos} (${formatLocalizedNumber(adminPhotos.length, lang)})`,
                  icon: Camera,
                },
                {
                  id: "USERS" as const,
                  label: `${dict.pages.admin.tabUsers} (${formatLocalizedNumber(adminUsers.length, lang)})`,
                  icon: Users,
                },
                {
                  id: "PAYOUTS" as const,
                  label: `${dict.pages.admin.tabPayouts} (${formatLocalizedNumber(pendingPayouts.length, lang)})`,
                  icon: Wallet,
                },
                { id: "NOTICES" as const, label: dict.pages.admin.tabNotices, icon: Megaphone },
                { id: "PROOFS" as const, label: dict.pages.admin.tabProofs, icon: ImageIcon },
                { id: "TRAFFIC" as const, label: dict.pages.admin.tabTraffic, icon: Activity },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`py-2 px-4 rounded-full text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === t.id
                        ? "bg-brand-purple text-white shadow-sm"
                        : "bg-white border border-brand-border text-brand-muted hover:text-brand-text"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === "CONTESTS" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-brand-border pb-3">
                    <PlusCircle className="w-5 h-5 text-brand-purple" />
                    <h2 className="text-base font-black text-brand-text">নতুন কনটেস্ট চালু করুন</h2>
                  </div>

                  {contestStatus && (
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                      {contestStatus}
                    </div>
                  )}

                  <form onSubmit={handleCreateContest} className="space-y-3.5">
                    <div>
                      <label className="text-[11px] font-bold text-brand-muted block mb-1">কনটেস্টের নাম / থিম</label>
                      <input
                        type="text"
                        required
                        value={contestTitle}
                        onChange={(e) => setContestTitle(e.target.value)}
                        className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-brand-muted block mb-1">Tier</label>
                        <select
                          value={contestTier}
                          onChange={(e) => {
                            const tier = e.target.value as any;
                            setContestTier(tier);
                            if (tier === "HOURLY_24") setContestPrize("5.00");
                            if (tier === "WEEKLY_7D") setContestPrize("25.00");
                            if (tier === "MONTHLY_30D") setContestPrize("100.00");
                          }}
                          className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs"
                        >
                          <option value="HOURLY_24">24 Hours</option>
                          <option value="WEEKLY_7D">7 Days</option>
                          <option value="MONTHLY_30D">30 Days</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-brand-muted block mb-1">Prize ($ USD)</label>
                        <input
                          type="number"
                          step="0.5"
                          required
                          value={contestPrize}
                          onChange={(e) => setContestPrize(e.target.value)}
                          className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 p-3 rounded-xl bg-brand-bg border border-brand-border cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contestAllowAi}
                        onChange={(e) => setContestAllowAi(e.target.checked)}
                        className="w-4 h-4 accent-brand-purple"
                      />
                      <span className="text-xs font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-brand-purple" /> Allow AI Art
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={contestLoading}
                      className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-deep text-white font-bold text-xs flex items-center justify-center gap-2"
                    >
                      <Trophy className="w-4 h-4 text-brand-gold" />
                      <span>{contestLoading ? dict.common.saving : "Launch Contest"}</span>
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-brand-border pb-3">
                    <h2 className="text-base font-black text-brand-text flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-brand-gold" />
                      <span>Active & Completed Contests</span>
                    </h2>
                    <span className="text-xs font-bold text-brand-muted">
                      {formatLocalizedNumber(activeContests.length, lang)}
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 no-scrollbar">
                    {activeContests.map((c) => (
                      <div
                        key={c.id}
                        className="p-4 rounded-2xl bg-brand-bg border border-brand-border flex items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                c.status === "ACTIVE"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {c.status}
                            </span>
                            <span className="text-[10px] text-brand-muted font-bold">{c.tier}</span>
                          </div>
                          <h4 className="text-xs font-bold text-brand-text">{c.title}</h4>
                          <div className="text-[11px] text-brand-muted">
                            {formatLocalizedNumber(c._count?.entries || 0, lang)} entries • Ends{" "}
                            {formatLocalizedDate(c.endTime, lang)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-base font-black text-brand-green font-mono">
                            ${formatLocalizedNumber(c.prizePool, lang)}
                          </span>
                          {c.status === "ACTIVE" && (
                            <button
                              type="button"
                              disabled={contestLoading}
                              onClick={() => handleResolveContest(c.id, c.title)}
                              className="px-3 py-1.5 rounded-full bg-brand-gold hover:bg-amber-400 text-brand-text text-[11px] font-black transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                              {lang === "bn" ? "বিজয়ী ঘোষণা" : "Pick Winner"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "PHOTOS" && (
              <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-brand-bg text-brand-muted uppercase font-bold border-b border-brand-border">
                      <tr>
                        <th className="p-4">Photo</th>
                        <th className="p-4">Creator</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Votes</th>
                        <th className="p-4 text-right">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/60">
                      {adminPhotos.map((p) => (
                        <tr key={p.id}>
                          <td className="p-4 flex items-center gap-3">
                            <img
                              src={p.imageUrl || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=120"}
                              alt={p.title}
                              className="w-12 h-9 rounded-lg object-cover border border-brand-border shrink-0"
                            />
                            <span className="font-bold text-brand-text max-w-[180px] truncate">{p.title}</span>
                          </td>
                          <td className="p-4 text-brand-muted">{p.user?.name || p.user?.email}</td>
                          <td className="p-4 font-semibold">{p.category}</td>
                          <td className="p-4">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                p.status === "APPROVED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : p.status === "PENDING_MODERATION"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="p-4 font-bold">{formatLocalizedNumber(p.voteCount || 0, lang)}</td>
                          <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                            {p.status !== "APPROVED" && (
                              <button
                                type="button"
                                onClick={() => handlePhotoStatus(p.id, "APPROVED")}
                                className="px-2.5 py-1 rounded-full bg-brand-green text-white font-bold text-[11px]"
                              >
                                Approve
                              </button>
                            )}
                            {p.status !== "REJECTED" && (
                              <button
                                type="button"
                                onClick={() => handlePhotoStatus(p.id, "REJECTED")}
                                className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[11px]"
                              >
                                Reject
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handlePhotoDelete(p.id)}
                              aria-label="Delete photo"
                              className="p-1.5 rounded-full bg-rose-50 text-brand-rose border border-rose-200 inline-flex items-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "USERS" && (
              <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-brand-bg text-brand-muted uppercase font-bold border-b border-brand-border">
                      <tr>
                        <th className="p-4">User</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Badge</th>
                        <th className="p-4">Points</th>
                        <th className="p-4">Wallet</th>
                        <th className="p-4">Photos / Votes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/60">
                      {adminUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="p-4">
                            <div className="font-bold text-brand-text">{u.name || "Photographer"}</div>
                            <div className="text-[11px] text-brand-muted font-mono">{u.email}</div>
                          </td>
                          <td className="p-4 font-bold">{u.role}</td>
                          <td className="p-4">
                            <select
                              value={u.badge}
                              onChange={(e) => handleUserBadgeChange(u.id, e.target.value)}
                              className="bg-brand-bg border border-brand-border rounded-lg px-2 py-1 text-[11px] font-bold"
                            >
                              <option value="NONE">NONE</option>
                              <option value="BLUE_VERIFIED">BLUE_VERIFIED</option>
                              <option value="FIRE_CREATOR">FIRE_CREATOR</option>
                              <option value="LEGENDARY">LEGENDARY</option>
                            </select>
                          </td>
                          <td className="p-4 font-bold">{formatLocalizedNumber(u.pointsBalance, lang)}</td>
                          <td className="p-4 font-bold text-brand-green font-mono">${u.walletBalance.toFixed(2)}</td>
                          <td className="p-4 text-brand-muted">
                            {formatLocalizedNumber(u._count?.photos || 0, lang)} /{" "}
                            {formatLocalizedNumber(u._count?.votesCast || 0, lang)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "PAYOUTS" && (
              <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-brand-bg text-brand-muted uppercase font-bold border-b border-brand-border">
                      <tr>
                        <th className="p-4">Creator</th>
                        <th className="p-4">Gateway</th>
                        <th className="p-4">Account</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/60">
                      {payouts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-10 text-center text-brand-muted">
                            {dict.common.noData}
                          </td>
                        </tr>
                      ) : (
                        payouts.map((item) => (
                          <tr key={item.id}>
                            <td className="p-4">
                              <div className="font-bold text-brand-text">{item.userName}</div>
                              <div className="text-[11px] text-brand-muted font-mono">{item.userEmail}</div>
                            </td>
                            <td className="p-4 font-bold">{item.gateway}</td>
                            <td className="p-4 font-mono font-bold">{item.accountDetails}</td>
                            <td className="p-4 font-black text-brand-green font-mono">${item.amount} USD</td>
                            <td className="p-4 font-bold">{item.status}</td>
                            <td className="p-4 text-right space-x-2">
                              {item.status === "PENDING" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handlePayoutAction(item.id, "APPROVE")}
                                    className="px-3 py-1.5 rounded-full bg-brand-green text-white font-bold text-xs inline-flex items-center gap-1"
                                  >
                                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePayoutAction(item.id, "REJECT")}
                                    className="px-3 py-1.5 rounded-full bg-rose-50 text-brand-rose border border-rose-200 font-bold text-xs inline-flex items-center gap-1"
                                  >
                                    <XCircle className="w-3.5 h-3.5" /> Reject
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "NOTICES" && (
              <div className="max-w-2xl bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-brand-border pb-3">
                  <Megaphone className="w-5 h-5 text-brand-purple" />
                  <h2 className="text-base font-black text-brand-text">{dict.pages.admin.tabNotices}</h2>
                </div>

                {noticeStatus && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    {noticeStatus}
                  </div>
                )}

                <form onSubmit={handlePostNotice} className="space-y-4">
                  <select
                    value={noticeTag}
                    onChange={(e) => setNoticeTag(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs"
                  >
                    <option value="PAYOUT">PAYOUT</option>
                    <option value="RULES">RULES</option>
                    <option value="UPDATE">UPDATE</option>
                    <option value="NOTICE">NOTICE</option>
                  </select>

                  <textarea
                    rows={3}
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="Write notice message..."
                    className="w-full bg-brand-bg border border-brand-border rounded-xl p-3.5 text-xs resize-none"
                  />

                  <button
                    type="submit"
                    disabled={loadingNotice}
                    className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-deep text-white font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{loadingNotice ? dict.common.saving : dict.common.submit}</span>
                  </button>
                </form>
              </div>
            )}

            {activeTab === "PROOFS" && (
              <div className="max-w-2xl bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-brand-border pb-3">
                  <ImageIcon className="w-5 h-5 text-brand-green" />
                  <h2 className="text-base font-black text-brand-text">{dict.pages.admin.tabProofs}</h2>
                </div>

                {proofStatus && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    {proofStatus}
                  </div>
                )}

                <form onSubmit={handlePostProof} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <input
                      type="text"
                      required
                      placeholder="Creator Name"
                      value={proofUser}
                      onChange={(e) => setProofUser(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="৳৫০০ / $5.00"
                      value={proofAmount}
                      onChange={(e) => setProofAmount(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <select
                      value={proofGateway}
                      onChange={(e) => setProofGateway(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs"
                    >
                      <option value="BKASH">bKash</option>
                      <option value="NAGAD">Nagad</option>
                      <option value="ROCKET">Rocket</option>
                      <option value="SKRILL">Skrill</option>
                    </select>
                    <input
                      type="text"
                      placeholder="TrxID (optional)"
                      value={proofTrx}
                      onChange={(e) => setProofTrx(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2.5 text-xs font-mono"
                    />
                  </div>

                  <div className="border-2 border-dashed border-brand-border rounded-2xl p-5 text-center bg-brand-bg">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofImageSelect}
                      className="hidden"
                      id="proof-upload-admin"
                    />
                    <label htmlFor="proof-upload-admin" className="cursor-pointer flex flex-col items-center gap-2">
                      <UploadCloud className="w-8 h-8 text-brand-green" />
                      <span className="text-xs font-bold text-brand-text">
                        {proofImageBase64 ? "✅ Screenshot Selected" : "Select Payment Screenshot"}
                      </span>
                    </label>
                    {proofImageBase64 && (
                      <img src={proofImageBase64} alt="Preview" className="max-h-40 mx-auto mt-3 rounded-xl" />
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={proofLoading}
                    className="w-full py-3 rounded-full bg-brand-green hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{proofLoading ? dict.common.saving : dict.common.submit}</span>
                  </button>
                </form>
              </div>
            )}

            {activeTab === "TRAFFIC" && <AdminTrafficPanel lang={lang} />}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
