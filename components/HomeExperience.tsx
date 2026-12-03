"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import AdSlot from "@/components/ads/AdSlot";
import NativeBannerSlot from "@/components/ads/NativeBannerSlot";
import HeroSlider from "@/components/home/HeroSlider";
import NoticesSidebar from "@/components/home/NoticesSidebar";
import CategoryDiscovery from "@/components/home/CategoryDiscovery";
import ContestCards from "@/components/home/ContestCards";
import QuickAccessPanel from "@/components/home/QuickAccessPanel";
import PhotoGallery, { GalleryFilter, GallerySort } from "@/components/home/PhotoGallery";
import LeaderboardWidget from "@/components/home/LeaderboardWidget";
import ChampionBanner from "@/components/home/ChampionBanner";
import PhotoLightboxModal from "@/components/modals/PhotoLightboxModal";
import UploadPhotoModal from "@/components/modals/UploadPhotoModal";
import VotingGateModal from "@/components/modals/VotingGateModal";
import DownloadQualityModal, { DownloadTierKey } from "@/components/modals/DownloadQualityModal";
import AuthModal from "@/components/modals/AuthModal";
import ProfileEditModal from "@/components/modals/ProfileEditModal";
import { AllCategoriesModal, NoticesModal, ProofLightboxModal } from "@/components/modals/InfoModals";
import { useLanguage } from "@/components/LanguageProvider";
import { resolveDownloadImageUrl } from "@/lib/formatters";
import { triggerSponsorDirectLink } from "@/lib/ads";

interface HomeExperienceProps {
  contests: any[];
  photos: any[];
  announcements: any[];
  payoutProofs?: any[];
  winnerPhoto?: any;
}

export default function HomeExperience({
  contests,
  photos: initialPhotos,
  announcements,
  payoutProofs = [],
}: HomeExperienceProps) {
  const { lang } = useLanguage();
  const { data: session, update: updateSession } = useSession();
  const sessionUser = (session?.user as any) || null;

  const [photoList, setPhotoList] = useState<any[]>(initialPhotos);
  const [proofs, setProofs] = useState<any[]>(payoutProofs);
  const [pointsOverride, setPointsOverride] = useState<number | undefined>(undefined);

  // Filters & Navigation
  const [activeNavTab, setActiveNavTab] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>("ALL");
  const [sortBy, setSortBy] = useState<GallerySort>("VOTES");

  // Modals
  const [previewPhoto, setPreviewPhoto] = useState<any | null>(null);
  const [votingPhoto, setVotingPhoto] = useState<any | null>(null);
  const [downloadPhoto, setDownloadPhoto] = useState<any | null>(null);
  const [viewingProof, setViewingProof] = useState<any | null>(null);
  const [isAllNoticesOpen, setIsAllNoticesOpen] = useState(false);
  const [isAllCategoriesOpen, setIsAllCategoriesOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadContestId, setUploadContestId] = useState<string>("");
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    setPhotoList(initialPhotos);
  }, [initialPhotos]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const upload = params.get("upload");
    const ref = params.get("ref")?.trim();
    if (ref) {
      try {
        window.localStorage.setItem("picearnhub_ref", ref);
        document.cookie = `picearnhub_ref=${encodeURIComponent(ref)}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
      } catch {}
    }
    if (q) setSearchQuery(q);
    if (upload === "1") {
      if (sessionUser) setIsUploadModalOpen(true);
      else setIsAuthModalOpen(true);
    }
  }, [sessionUser]);

  useEffect(() => {
    if (proofs.length === 0) {
      fetch("/api/admin/proofs")
        .then((res) => res.json())
        .then((data) => {
          if (data.proofs) setProofs(data.proofs);
        })
        .catch(() => {});
    }
  }, [proofs.length]);

  const currentPoints =
    pointsOverride !== undefined
      ? pointsOverride
      : typeof sessionUser?.pointsBalance === "number"
      ? sessionUser.pointsBalance
      : 0;

  const getPhotoUrl = (photo: any) => {
    if (!photo) return "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1200&h=675&fit=crop";
    if (photo.imageUrl) return photo.imageUrl;
    return "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&h=675&fit=crop";
  };

  const openUploadForContest = (contestId?: string) => {
    if (contestId) setUploadContestId(contestId);
    if (!sessionUser) {
      setIsAuthModalOpen(true);
    } else {
      setIsUploadModalOpen(true);
    }
  };

  const handleRequestVote = (photo: any) => {
    if (!sessionUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setVotingPhoto(photo);
  };

  const handleConfirmVote = async (photo: any, skipWithPoints: boolean) => {
    try {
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
        setVotingPhoto(null);
        return;
      }

      setPhotoList((prev) =>
        prev.map((p) =>
          p.id === photo.id ? { ...p, voteCount: data.votes ?? (p.voteCount || 0) + 1, hasVoted: true } : p
        )
      );
      if (previewPhoto?.id === photo.id) {
        setPreviewPhoto((prev: any) => ({
          ...prev,
          voteCount: data.votes ?? (prev.voteCount || 0) + 1,
          hasVoted: true,
        }));
      }
      if (typeof data.pointsBalance === "number") {
        setPointsOverride(data.pointsBalance);
        updateSession();
      }
      setVotingPhoto(null);
      alert(lang === "bn" ? "🎉 আপনার মূল্যবান ভোটটি সফলভাবে গ্রহণ করা হয়েছে!" : "🎉 Vote registered successfully!");
    } catch {
      alert(lang === "bn" ? "ভোট দেওয়া সম্ভব হয়নি।" : "Voting failed. Please try again.");
    }
  };

  const handleExecuteDownload = async (
    photo: any,
    tier: DownloadTierKey,
    method: "FREE" | "AD" | "POINTS"
  ) => {
    if (!photo) return;

    try {
      const unlockRes = await fetch("/api/download/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId: photo.id, tier, method }),
      });
      const unlockData = await unlockRes.json();
      if (!unlockRes.ok) {
        alert(unlockData.error || "Download unlock failed.");
        return;
      }
      if (typeof unlockData.pointsBalance === "number") {
        setPointsOverride(unlockData.pointsBalance);
        updateSession();
      }
    } catch {
      // allow free fallback if network glitch on telemetry
      if (method === "POINTS") {
        alert(lang === "bn" ? "পয়েন্ট আনলক ব্যর্থ হয়েছে।" : "Points unlock failed.");
        return;
      }
    }

    const photoUrl = resolveDownloadImageUrl(photo, tier, getPhotoUrl(photo));
    const cleanTitle = (photo.title || "photo").replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, "_");
    const ext = photoUrl.includes(".webp") ? "webp" : "jpg";
    const safeFilename = `picearnhub_${cleanTitle}_${tier.toLowerCase()}.${ext}`;

    setDownloadPhoto(null);

    if (photoUrl.startsWith("data:")) {
      const link = document.createElement("a");
      link.href = photoUrl;
      link.download = safeFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = photoUrl;

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0);

        // Apply subtle PicEarnHub watermark for 720P_WM tier
        if (tier === "720P_WM" && ctx) {
          const fontSize = Math.max(18, Math.round(canvas.width * 0.028));
          ctx.font = `bold ${fontSize}px sans-serif`;
          ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
          ctx.strokeStyle = "rgba(23, 21, 47, 0.6)";
          ctx.lineWidth = 3;
          const label = "PicEarnHub";
          const x = canvas.width - ctx.measureText(label).width - 20;
          const y = canvas.height - 20;
          ctx.strokeText(label, x, y);
          ctx.fillText(label, x, y);
        }

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const blobUrl = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = blobUrl;
              a.download = safeFilename;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
            } else {
              window.location.href = `/api/download?url=${encodeURIComponent(photoUrl)}&filename=${encodeURIComponent(safeFilename)}`;
            }
          },
          "image/jpeg",
          0.94
        );
      } catch {
        window.location.href = `/api/download?url=${encodeURIComponent(photoUrl)}&filename=${encodeURIComponent(safeFilename)}`;
      }
    };

    img.onerror = () => {
      window.location.href = `/api/download?url=${encodeURIComponent(photoUrl)}&filename=${encodeURIComponent(safeFilename)}`;
    };
  };

  const heroSlides = useMemo(() => photoList.slice(0, 5), [photoList]);

  const filteredPhotos = useMemo(() => {
    const filtered = photoList.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title?.toLowerCase().includes(q);
        const matchAuthor = p.user?.name?.toLowerCase().includes(q);
        const matchCategory = p.category?.toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchCategory) return false;
      }

      if (selectedCategory !== "ALL") {
        if ((p.category || "").toLowerCase() !== selectedCategory.toLowerCase()) return false;
      }

      if (activeFilter === "16:9") return p.aspectRatio === "RATIO_16_9";
      if (activeFilter === "9:16") return p.aspectRatio === "RATIO_9_16";
      if (activeFilter === "FREE") return Boolean(p.isFree);
      if (activeFilter === "AI") return Boolean(p.isAiGenerated);
      if (activeFilter === "HD") return true;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "NEWEST") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "VIEWS") {
        return (b.viewCount || 0) - (a.viewCount || 0);
      }
      return (b.voteCount || 0) - (a.voteCount || 0);
    });
  }, [photoList, searchQuery, selectedCategory, activeFilter, sortBy]);

  const leaderboardCreators = useMemo(() => {
    const map = new Map<string, any>();
    for (const p of photoList) {
      const u = p.user;
      if (!u) continue;
      const existing = map.get(u.id) || {
        id: u.id,
        name: u.name || "Photographer",
        avatarUrl: u.avatarUrl || u.image,
        badge: u.badge,
        votes: 0,
      };
      existing.votes += p.voteCount || 0;
      map.set(u.id, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.votes - a.votes);
  }, [photoList]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeNav={activeNavTab}
        onNavSelect={setActiveNavTab}
        onOpenUpload={() => openUploadForContest()}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenEditProfile={() => setIsProfileModalOpen(true)}
        announcements={announcements}
        overridePointsBalance={pointsOverride}
      />

      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-8 pt-3 md:pt-4 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT MAIN COLUMN (8 Cols) — Tight 16px vertical rhythm */}
          <div className="lg:col-span-8 flex flex-col gap-4 min-w-0 self-start">
            <HeroSlider
              slides={heroSlides}
              onPreviewPhoto={setPreviewPhoto}
              onJoinContest={() => openUploadForContest()}
              getPhotoUrl={getPhotoUrl}
            />

            <CategoryDiscovery
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onOpenAllCategories={() => setIsAllCategoriesOpen(true)}
            />

            <ContestCards
              contests={contests}
              onJoinContest={(id) => openUploadForContest(id)}
            />

            <NativeBannerSlot />

            <PhotoGallery
              photos={filteredPhotos}
              selectedCategory={selectedCategory}
              onClearCategory={() => setSelectedCategory("ALL")}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              searchQuery={searchQuery}
              onClearAll={() => {
                setSelectedCategory("ALL");
                setActiveFilter("ALL");
                setSearchQuery("");
              }}
              onPreviewPhoto={setPreviewPhoto}
              onVotePhoto={handleRequestVote}
              onDownloadPhoto={setDownloadPhoto}
              getPhotoUrl={getPhotoUrl}
            />
          </div>

          {/* RIGHT SIDEBAR COLUMN (4 Cols) — Tight 16px vertical rhythm */}
          <aside className="lg:col-span-4 flex flex-col gap-4 min-w-0">
            <NoticesSidebar
              announcements={announcements}
              proofs={proofs}
              onViewProof={setViewingProof}
              onViewAllNotices={() => setIsAllNoticesOpen(true)}
            />

            {/* AD PLACEMENT 1: Dedicated 300x250 Adsterra Slot Below Live News */}
            <div className="rounded-3xl bg-white border border-brand-border p-3 shadow-sm flex items-center justify-center overflow-hidden">
              <AdSlot zoneId="32346376" width={300} height={250} />
            </div>

            <QuickAccessPanel />

            <LeaderboardWidget creators={leaderboardCreators} />

            {/* Sticky Lower Sidebar: Compact 160x300 Ad + Champion CTA paired side-by-side */}
            <div className="lg:sticky lg:top-[104px] grid grid-cols-1 sm:grid-cols-[186px_1fr] lg:grid-cols-1 xl:grid-cols-[186px_1fr] gap-4 items-stretch">
              {/* AD PLACEMENT 2: Snug 160x300 Adsterra Slot */}
              <div className="w-fit mx-auto sm:w-full lg:w-fit lg:mx-auto xl:w-full rounded-3xl bg-white border border-brand-border p-2.5 shadow-sm flex items-center justify-center overflow-hidden">
                <AdSlot
                  zoneId="a07b999d42732ee183bea5ceec3fb2a4"
                  adKey={
                    process.env.NEXT_PUBLIC_ADSTERRA_160x300_KEY ||
                    "a07b999d42732ee183bea5ceec3fb2a4"
                  }
                  width={160}
                  height={300}
                />
              </div>

              <ChampionBanner
                onJoinClick={() => openUploadForContest()}
                className="h-full"
              />
            </div>
          </aside>
        </div>
      </div>

      <SiteFooter />

      {/* Modals */}
      <PhotoLightboxModal
        photo={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
        onVote={handleRequestVote}
        onDownload={setDownloadPhoto}
        getPhotoUrl={getPhotoUrl}
      />

      <UploadPhotoModal
        isOpen={isUploadModalOpen}
        contests={contests}
        initialContestId={uploadContestId}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={(newPhoto, updatedPoints) => {
          setPhotoList((prev) => [newPhoto, ...prev]);
          if (typeof updatedPoints === "number") {
            setPointsOverride(updatedPoints);
          }
          updateSession();
          setIsUploadModalOpen(false);
          alert(
            lang === "bn"
              ? "🎉 ছবি জমা সফল হয়েছে! আপনার অ্যাকাউন্টে ১৫ পয়েন্ট বোনাস যুক্ত হয়েছে।"
              : "🎉 Photo submitted! +15 Points awarded."
          );
        }}
      />

      <VotingGateModal
        photo={votingPhoto}
        pointsBalance={currentPoints}
        onClose={() => setVotingPhoto(null)}
        onTriggerAdLink={triggerSponsorDirectLink}
        onConfirmVote={handleConfirmVote}
      />

      <DownloadQualityModal
        photo={downloadPhoto}
        pointsBalance={currentPoints}
        isSignedIn={Boolean(sessionUser)}
        onClose={() => setDownloadPhoto(null)}
        onTriggerAdLink={triggerSponsorDirectLink}
        onExecuteDownload={handleExecuteDownload}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={() => {
          setIsAuthModalOpen(false);
          updateSession();
        }}
      />

      <ProfileEditModal
        isOpen={isProfileModalOpen}
        user={sessionUser}
        onClose={() => setIsProfileModalOpen(false)}
        onSaved={() => {
          setIsProfileModalOpen(false);
          updateSession();
          alert(lang === "bn" ? "প্রোফাইল সফলভাবে আপডেট করা হয়েছে!" : "Profile updated successfully!");
        }}
      />

      <ProofLightboxModal proof={viewingProof} onClose={() => setViewingProof(null)} />

      <NoticesModal
        isOpen={isAllNoticesOpen}
        announcements={announcements}
        onClose={() => setIsAllNoticesOpen(false)}
      />

      <AllCategoriesModal
        isOpen={isAllCategoriesOpen}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onClose={() => setIsAllCategoriesOpen(false)}
      />
    </div>
  );
}
