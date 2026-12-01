"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowLeft, CheckCircle, Flame, Sparkles, Heart, Download, Eye } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ShareButtons from "@/components/social/ShareButtons";
import AdSlot from "@/components/ads/AdSlot";
import NativeBannerSlot from "@/components/ads/NativeBannerSlot";
import VotingGateModal from "@/components/modals/VotingGateModal";
import DownloadQualityModal, { DownloadTierKey } from "@/components/modals/DownloadQualityModal";
import AuthModal from "@/components/modals/AuthModal";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber, resolveDownloadImageUrl } from "@/lib/formatters";

export default function PhotoDetailClient({ initialPhoto }: { initialPhoto: any }) {
  const { lang, dict } = useLanguage();
  const { data: session, update: updateSession } = useSession();
  const sessionUser = (session?.user as any) || null;

  const [photo, setPhoto] = useState<any>(initialPhoto);
  const [votingOpen, setVotingOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [pointsOverride, setPointsOverride] = useState<number | undefined>(undefined);

  const photoUrl =
    photo.imageUrl || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600";
  const isPortrait = photo.aspectRatio === "RATIO_9_16";
  const avatar = photo.user?.avatarUrl || photo.user?.image;
  const currentPoints =
    pointsOverride !== undefined
      ? pointsOverride
      : typeof sessionUser?.pointsBalance === "number"
      ? sessionUser.pointsBalance
      : 0;

  const triggerAdsterraDirectLink = () => {
    const directLink =
      process.env.NEXT_PUBLIC_ADSTERRA_DIRECT_LINK ||
      "https://asiafilm.org/4/2a484ad42c374471ff9da78604cdb7d8";
    if (directLink) window.open(directLink, "_blank", "noopener,noreferrer");
  };

  const handleConfirmVote = async (_p: any, skipWithPoints: boolean) => {
    const res = await fetch(`/api/photos/${photo.id}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skipWithPoints,
        fingerprint: typeof window !== "undefined" ? window.navigator.userAgent : "browser",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Vote rejected.");
      setVotingOpen(false);
      return;
    }
    setPhoto((prev: any) => ({
      ...prev,
      voteCount: data.votes ?? (prev.voteCount || 0) + 1,
      hasVoted: true,
    }));
    if (typeof data.pointsBalance === "number") {
      setPointsOverride(data.pointsBalance);
      updateSession();
    }
    setVotingOpen(false);
    alert(lang === "bn" ? "🎉 আপনার ভোটটি সফলভাবে গ্রহণ করা হয়েছে!" : "🎉 Vote registered successfully!");
  };

  const handleExecuteDownload = async (
    targetPhoto: any,
    tier: DownloadTierKey,
    method: "FREE" | "AD" | "POINTS"
  ) => {
    const unlockRes = await fetch("/api/download/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId: targetPhoto.id, tier, method }),
    });
    const unlockData = await unlockRes.json();
    if (!unlockRes.ok) {
      alert(unlockData.error || "Download failed.");
      return;
    }
    if (typeof unlockData.pointsBalance === "number") {
      setPointsOverride(unlockData.pointsBalance);
      updateSession();
    }
    setDownloadOpen(false);
    const resolvedUrl = resolveDownloadImageUrl(targetPhoto, tier, photoUrl);
    const cleanTitle = (targetPhoto.title || "photo").replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, "_");
    const ext = resolvedUrl.includes(".webp") ? "webp" : "jpg";
    const safeFilename = `picearnhub_${cleanTitle}_${tier.toLowerCase()}.${ext}`;
    window.location.href = `/api/download?url=${encodeURIComponent(resolvedUrl)}&filename=${encodeURIComponent(safeFilename)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader onOpenAuth={() => setAuthOpen(true)} overridePointsBalance={pointsOverride} />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-2 rounded-full border border-brand-border shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{dict.pages.photoDetail.backToGallery}</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-3xl overflow-hidden bg-white border border-brand-border shadow-sm p-2.5">
              <div
                className={`relative w-full ${
                  isPortrait ? "aspect-[9/16] max-h-[700px]" : "aspect-[16/9] max-h-[540px]"
                } rounded-2xl overflow-hidden bg-black flex items-center justify-center`}
              >
                <img src={photoUrl} alt={photo.title} className="max-w-full max-h-full object-contain" />
              </div>
            </div>

            <ShareButtons
              photoId={photo.id}
              photoTitle={photo.title}
              creatorName={photo.user?.name || "Photographer"}
            />
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-brand-bg text-brand-text">
                  {isPortrait ? dict.common.portrait : dict.common.landscape}
                </span>
                {photo.isAiGenerated && (
                  <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-brand-purple text-white flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> {dict.common.aiArt}
                  </span>
                )}
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-brand-lavender text-brand-purple">
                  {dict.pages.photoDetail.categoryPrefix} {photo.category}
                </span>
              </div>

              <h1 className="text-xl md:text-2xl font-black text-brand-text leading-snug">{photo.title}</h1>
              {photo.description && (
                <p className="text-xs text-brand-muted leading-relaxed">{photo.description}</p>
              )}

              {photo.user?.id ? (
                <Link
                  href={`/creators/${photo.user.id}`}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-brand-bg hover:bg-brand-lavender/60 border border-brand-border transition-colors"
                >
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-white border border-brand-border flex items-center justify-center shrink-0">
                    {avatar ? (
                      <img src={avatar} alt={photo.user?.name || "Creator"} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-black text-sm text-brand-purple">
                        {photo.user?.name?.charAt(0) || "U"}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-bold text-sm text-brand-text">
                      <span className="truncate">{photo.user?.name || "Photographer"}</span>
                      {photo.user?.badge === "BLUE_VERIFIED" && <CheckCircle className="w-4 h-4 text-brand-blue shrink-0" />}
                      {photo.user?.badge === "FIRE_CREATOR" && (
                        <Flame className="w-4 h-4 text-orange-500 fill-orange-500 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-brand-muted">{photo.user?.location || dict.common.bangladesh}</span>
                  </div>
                </Link>
              ) : (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-brand-bg border border-brand-border">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-white border border-brand-border flex items-center justify-center shrink-0">
                    {avatar ? (
                      <img src={avatar} alt={photo.user?.name || "Creator"} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-black text-sm text-brand-purple">
                        {photo.user?.name?.charAt(0) || "U"}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-bold text-sm text-brand-text">
                      <span className="truncate">{photo.user?.name || "Photographer"}</span>
                    </div>
                    <span className="text-xs text-brand-muted">{photo.user?.location || dict.common.bangladesh}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100 text-center">
                  <span className="text-[10px] text-rose-800 font-bold block">{dict.pages.photoDetail.earnedVotes}</span>
                  <span className="text-lg font-black text-brand-rose inline-flex items-center gap-1 mt-0.5">
                    <Heart className="w-4 h-4 fill-brand-rose" />
                    {formatLocalizedNumber(photo.voteCount || 0, lang)}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-brand-bg border border-brand-border text-center">
                  <span className="text-[10px] text-brand-muted font-bold block">{dict.pages.photoDetail.viewsLabel}</span>
                  <span className="text-lg font-black text-brand-text inline-flex items-center gap-1 mt-0.5">
                    <Eye className="w-4 h-4 text-brand-purple" />
                    {formatLocalizedNumber(photo.viewCount || 0, lang)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-brand-border">
                <button
                  type="button"
                  disabled={photo.hasVoted}
                  onClick={() => {
                    if (!sessionUser) setAuthOpen(true);
                    else setVotingOpen(true);
                  }}
                  className="w-full py-3 rounded-full bg-brand-gold hover:bg-amber-400 disabled:opacity-50 text-brand-text font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span>{photo.hasVoted ? dict.gallery.votedBtn : dict.pages.photoDetail.voteOnHome}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDownloadOpen(true)}
                  className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-deep text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{dict.pages.photoDetail.downloadOptions}</span>
                </button>
              </div>
            </div>

            <div className="bg-white border border-brand-border rounded-3xl p-3 flex items-center justify-center shadow-sm">
              <AdSlot zoneId="32346376" width={300} height={250} />
            </div>
          </div>
        </div>

        <NativeBannerSlot />
      </main>

      <SiteFooter />

      <VotingGateModal
        photo={votingOpen ? photo : null}
        pointsBalance={currentPoints}
        onClose={() => setVotingOpen(false)}
        onTriggerAdLink={triggerAdsterraDirectLink}
        onConfirmVote={handleConfirmVote}
      />

      <DownloadQualityModal
        photo={downloadOpen ? photo : null}
        pointsBalance={currentPoints}
        isSignedIn={Boolean(sessionUser)}
        onClose={() => setDownloadOpen(false)}
        onTriggerAdLink={triggerAdsterraDirectLink}
        onExecuteDownload={handleExecuteDownload}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={() => {
          setAuthOpen(false);
          updateSession();
        }}
      />
    </div>
  );
}
