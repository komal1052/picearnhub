"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Sparkles,
  Download,
  Heart,
  Eye,
  CheckCircle,
  Maximize2,
  X,
  ImageOff,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { PHOTO_CATEGORIES } from "@/lib/categories";
import { formatLocalizedNumber } from "@/lib/formatters";

export type GalleryFilter = "ALL" | "16:9" | "9:16" | "FREE" | "AI" | "HD";
export type GallerySort = "VOTES" | "NEWEST" | "VIEWS";

interface PhotoGalleryProps {
  photos: any[];
  selectedCategory: string;
  onClearCategory: () => void;
  activeFilter: GalleryFilter;
  onFilterChange: (filter: GalleryFilter) => void;
  sortBy: GallerySort;
  onSortChange: (sort: GallerySort) => void;
  searchQuery: string;
  onClearAll: () => void;
  onPreviewPhoto: (photo: any) => void;
  onVotePhoto: (photo: any) => void;
  onDownloadPhoto: (photo: any) => void;
  getPhotoUrl: (photo: any) => string;
}

function getRatioWeight(aspectRatio?: string): number {
  if (aspectRatio === "RATIO_9_16") return 1.65;
  if (aspectRatio === "RATIO_4_5") return 1.25;
  if (aspectRatio === "RATIO_1_1") return 1.0;
  return 0.5625; // 16:9
}

export default function PhotoGallery({
  photos,
  selectedCategory,
  onClearCategory,
  activeFilter,
  onFilterChange,
  sortBy,
  onSortChange,
  searchQuery,
  onClearAll,
  onPreviewPhoto,
  onVotePhoto,
  onDownloadPhoto,
  getPhotoUrl,
}: PhotoGalleryProps) {
  const { lang, dict } = useLanguage();
  const [visibleCount, setVisibleCount] = useState(12);
  const displayedPhotos = photos.slice(0, visibleCount);
  const hasMore = photos.length > visibleCount;

  // Balance photos across 2 spacious Unsplash-style columns so 16:9 photos are large (~425px wide)
  const [leftCol, rightCol] = useMemo(() => {
    const left: any[] = [];
    const right: any[] = [];
    let leftHeight = 0;
    let rightHeight = 0;

    for (const photo of displayedPhotos) {
      const weight = getRatioWeight(photo.aspectRatio);
      if (leftHeight <= rightHeight) {
        left.push(photo);
        leftHeight += weight;
      } else {
        right.push(photo);
        rightHeight += weight;
      }
    }
    return [left, right];
  }, [displayedPhotos]);

  const filterButtons: { id: GalleryFilter; label: string }[] = [
    { id: "ALL", label: dict.filters.all },
    { id: "16:9", label: dict.filters.landscape },
    { id: "9:16", label: dict.filters.portrait },
    { id: "FREE", label: dict.filters.free },
    { id: "AI", label: dict.filters.aiArt },
    { id: "HD", label: dict.filters.hd2k },
  ];

  const renderPhotoCard = (photo: any) => {
    const ratioClass =
      photo.aspectRatio === "RATIO_9_16"
        ? "aspect-[9/16]"
        : photo.aspectRatio === "RATIO_1_1"
        ? "aspect-square"
        : photo.aspectRatio === "RATIO_4_5"
        ? "aspect-[4/5]"
        : "aspect-[16/9]";

    const creatorAvatar = photo.user?.avatarUrl || photo.user?.image;

    return (
      <article
        key={photo.id}
        onClick={() => onPreviewPhoto(photo)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onPreviewPhoto(photo);
          }
        }}
        className={`group relative rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-zoom-in bg-slate-900 border border-brand-border ${ratioClass}`}
      >
        <img
          src={getPhotoUrl(photo)}
          alt={photo.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />

        {/* UNSPLASH-STYLE HOVER OVERLAY: Hidden before mouse/pointer hover on desktop */}
        <div
          className="
            absolute inset-0 z-20
            bg-gradient-to-t from-black/85 via-black/25 to-black/45
            opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
            transition-opacity duration-200
            p-4 flex flex-col justify-between text-white
          "
        >
          {/* Top Bar on Hover: Quality/AI Badges + Vote/Download/Expand */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white">
                {photo.aspectRatio === "RATIO_9_16" ? "9:16 • HD" : "HD • 2K"}
              </span>
              {photo.isAiGenerated && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-brand-purple text-white inline-flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onVotePhoto(photo);
                }}
                disabled={photo.hasVoted}
                aria-label={photo.hasVoted ? dict.gallery.votedBtn : dict.gallery.voteBtn}
                className={`h-8 px-3 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shadow-sm ${
                  photo.hasVoted
                    ? "bg-brand-rose text-white cursor-default"
                    : "bg-white/95 hover:bg-brand-gold text-brand-text"
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    photo.hasVoted ? "fill-white text-white" : "fill-brand-rose text-brand-rose"
                  }`}
                />
                <span>{photo.hasVoted ? dict.gallery.votedBtn : dict.gallery.voteBtn}</span>
                <span className="opacity-45">•</span>
                <span>{formatLocalizedNumber(photo.voteCount || 0, lang)}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownloadPhoto(photo);
                }}
                aria-label={dict.gallery.downloadBtnTitle}
                title={dict.gallery.downloadBtnTitle}
                className="w-8 h-8 rounded-full bg-white/95 hover:bg-white text-brand-text hover:text-brand-purple flex items-center justify-center transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
              </button>

              <span className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Bottom Bar on Hover: Photo Title + Photographer + Views */}
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-white truncate drop-shadow-sm">
              {photo.title}
            </h3>

            <div className="flex items-center justify-between gap-2">
              {photo.user?.id ? (
                <Link
                  href={`/creators/${photo.user.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 min-w-0 hover:underline"
                >
                  {creatorAvatar ? (
                    <img
                      src={creatorAvatar}
                      alt={photo.user?.name || "Photographer"}
                      className="w-6 h-6 rounded-full object-cover border border-white/50 shrink-0"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-brand-gold text-brand-text font-bold text-[10px] flex items-center justify-center shrink-0">
                      {(photo.user?.name || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-white/95 truncate">
                    {photo.user?.name || "Photographer"}
                  </span>
                  {photo.user?.badge === "BLUE_VERIFIED" && (
                    <CheckCircle className="w-3.5 h-3.5 text-brand-blue fill-white shrink-0" />
                  )}
                  {photo.user?.badge === "FIRE_CREATOR" && (
                    <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400 shrink-0" />
                  )}
                </Link>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  {creatorAvatar ? (
                    <img
                      src={creatorAvatar}
                      alt={photo.user?.name || "Photographer"}
                      className="w-6 h-6 rounded-full object-cover border border-white/50 shrink-0"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-brand-gold text-brand-text font-bold text-[10px] flex items-center justify-center shrink-0">
                      {(photo.user?.name || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-white/95 truncate">
                    {photo.user?.name || "Photographer"}
                  </span>
                </div>
              )}

              <span className="inline-flex items-center gap-1 text-xs text-slate-200 font-semibold shrink-0">
                <Eye className="w-3.5 h-3.5" />
                {formatLocalizedNumber(photo.viewCount || 0, lang)}
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div id="trending-gallery" className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base md:text-xl font-black text-brand-text flex items-center gap-2">
          <Flame className="w-5 h-5 text-brand-rose fill-brand-rose" />
          <span>{dict.gallery.trendingHeading}</span>
        </h2>

        <Link
          href="/hall-of-fame"
          className="text-xs font-bold text-brand-purple hover:text-brand-deep hover:underline"
        >
          {dict.gallery.viewAll}
        </Link>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white p-3 rounded-2xl border border-brand-border shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => onFilterChange(btn.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                activeFilter === btn.id
                  ? "bg-brand-purple text-white shadow-xs"
                  : "bg-brand-bg text-brand-muted hover:text-brand-text hover:bg-brand-lavender/70"
              }`}
            >
              {btn.label}
            </button>
          ))}

          {selectedCategory !== "ALL" && (
            <button
              type="button"
              onClick={onClearCategory}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-lavender text-brand-purple text-xs font-bold whitespace-nowrap"
            >
              <span>
                {(() => {
                  const found = PHOTO_CATEGORIES.find(
                    (c) => c.value.toLowerCase() === selectedCategory.toLowerCase()
                  );
                  return found ? dict.discovery.cats[found.labelKey] : selectedCategory;
                })()}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0 ml-auto">
          <span className="text-brand-muted font-semibold">{dict.filters.sortLabel}</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as GallerySort)}
            aria-label={dict.filters.sortLabel}
            className="bg-brand-bg border border-brand-border rounded-full px-3 py-1.5 text-xs font-bold text-brand-text focus:border-brand-purple"
          >
            <option value="VOTES">{dict.filters.sortTopVotes}</option>
            <option value="NEWEST">{dict.filters.sortNewest}</option>
            <option value="VIEWS">{dict.filters.sortPopular}</option>
          </select>
        </div>
      </div>

      {/* Empty State or Spacious 2-Column Balanced Unsplash Masonry */}
      {photos.length === 0 ? (
        <div className="bg-white rounded-3xl border border-brand-border p-10 text-center space-y-3 shadow-xs">
          <ImageOff className="w-10 h-10 text-brand-muted mx-auto opacity-70" />
          <h3 className="text-sm font-extrabold text-brand-text">{dict.gallery.emptyTitle}</h3>
          <p className="text-xs text-brand-muted max-w-md mx-auto">{dict.gallery.emptyDesc}</p>
          {(selectedCategory !== "ALL" || activeFilter !== "ALL" || searchQuery.trim()) && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-4 py-2 rounded-full bg-brand-purple text-white text-xs font-bold hover:bg-brand-deep transition-colors"
            >
              {dict.filters.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile: 1 column stacked with touch actions below each photo; Desktop/Tablet: 2 balanced spacious columns with clean hover-over overlay */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-4">
              {leftCol.map((photo) => (
                <div key={photo.id} className="space-y-1.5">
                  {renderPhotoCard(photo)}
                  {/* Touch-device action strip (hidden on hover-capable desktop pointers) */}
                  <div className="flex sm:hidden items-center justify-between px-1 text-xs">
                    <span className="font-bold text-brand-text truncate pr-2">{photo.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onVotePhoto(photo)}
                        disabled={photo.hasVoted}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-brand-border font-bold text-brand-text"
                      >
                        <Heart className="w-3 h-3 fill-brand-rose text-brand-rose" />
                        <span>{formatLocalizedNumber(photo.voteCount || 0, lang)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadPhoto(photo)}
                        aria-label={dict.gallery.downloadBtnTitle}
                        className="p-1.5 rounded-full bg-white border border-brand-border text-brand-text"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              {rightCol.map((photo) => (
                <div key={photo.id} className="space-y-1.5">
                  {renderPhotoCard(photo)}
                  <div className="flex sm:hidden items-center justify-between px-1 text-xs">
                    <span className="font-bold text-brand-text truncate pr-2">{photo.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onVotePhoto(photo)}
                        disabled={photo.hasVoted}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-brand-border font-bold text-brand-text"
                      >
                        <Heart className="w-3 h-3 fill-brand-rose text-brand-rose" />
                        <span>{formatLocalizedNumber(photo.voteCount || 0, lang)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadPhoto(photo)}
                        aria-label={dict.gallery.downloadBtnTitle}
                        className="p-1.5 rounded-full bg-white border border-brand-border text-brand-text"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {hasMore && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="px-6 py-2.5 rounded-full bg-white hover:bg-brand-lavender border border-brand-border text-xs font-bold text-brand-text shadow-xs transition-colors"
              >
                {dict.gallery.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
