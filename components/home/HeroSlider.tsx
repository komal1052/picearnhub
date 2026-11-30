"use client";

import { useEffect, useState } from "react";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Flame,
  Eye,
  Heart,
  Pause,
  Play,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

interface HeroSliderProps {
  slides: any[];
  onPreviewPhoto: (photo: any) => void;
  onJoinContest: () => void;
  getPhotoUrl: (photo: any) => string;
}

export default function HeroSlider({
  slides,
  onPreviewPhoto,
  onJoinContest,
  getPhotoUrl,
}: HeroSliderProps) {
  const { lang, dict } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  const activePhoto = slides[currentIndex] || slides[0];
  if (!activePhoto) return null;

  const creatorAvatar = activePhoto.user?.avatarUrl || activePhoto.user?.image;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onClick={() => onPreviewPhoto(activePhoto)}
      className="relative rounded-3xl overflow-hidden bg-brand-text border border-brand-border shadow-md h-[340px] sm:h-[380px] md:h-[420px] group cursor-pointer flex flex-col justify-end p-5 sm:p-7 md:p-8"
    >
      <img
        key={activePhoto.id}
        src={getPhotoUrl(activePhoto)}
        alt={activePhoto.title}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />

      {/* Top Row: Featured Photo Badge + Pause Toggle */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 bg-brand-purple/95 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full font-bold text-xs shadow-md">
          <Star className="w-3.5 h-3.5 text-brand-gold fill-brand-gold" />
          <span>{dict.hero.badge}</span>
        </div>

        {slides.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsPaused((prev) => !prev);
            }}
            aria-label={isPaused ? dict.hero.playSlide : dict.hero.pauseSlide}
            className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Prev / Next Slide Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
            }}
            aria-label={dict.hero.prevSlide}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white flex items-center justify-center transition-opacity md:opacity-0 md:group-hover:opacity-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((prev) => (prev + 1) % slides.length);
            }}
            aria-label={dict.hero.nextSlide}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white flex items-center justify-center transition-opacity md:opacity-0 md:group-hover:opacity-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Main Content */}
      <div className="relative z-10 space-y-2.5 max-w-xl pl-8 sm:pl-10 pr-12 sm:pr-20 pb-3 sm:pb-0">
        <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-white leading-tight drop-shadow">
          {activePhoto.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed">
          {activePhoto.description || dict.hero.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreviewPhoto(activePhoto);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-gold hover:bg-amber-400 text-brand-text font-black text-xs shadow-md transition-transform active:scale-95"
          >
            <span>{dict.hero.viewDetails}</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJoinContest();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold text-xs border border-white/25 transition-colors"
          >
            <span>{dict.hero.joinContestBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Photographer + Stats Strip */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-white/90">
          <div className="inline-flex items-center gap-2 font-bold">
            {creatorAvatar ? (
              <img
                src={creatorAvatar}
                alt={activePhoto.user?.name || "Photographer"}
                className="w-6 h-6 rounded-full object-cover border border-white/40"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-brand-purple text-white font-bold text-[10px] flex items-center justify-center">
                {(activePhoto.user?.name || "U").charAt(0).toUpperCase()}
              </div>
            )}
            <span>{activePhoto.user?.name || "Creator"}</span>
            {activePhoto.user?.badge === "BLUE_VERIFIED" && (
              <CheckCircle className="w-3.5 h-3.5 text-brand-blue fill-white" />
            )}
            {activePhoto.user?.badge === "FIRE_CREATOR" && (
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
            )}
          </div>

          <span className="text-white/40">•</span>

          <span className="inline-flex items-center gap-1 font-semibold">
            <Eye className="w-3.5 h-3.5 text-slate-200" />
            {formatLocalizedNumber(activePhoto.viewCount || 0, lang)}
          </span>

          <span className="text-white/40">•</span>

          <span className="inline-flex items-center gap-1 font-bold text-rose-300">
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            {formatLocalizedNumber(activePhoto.voteCount || 0, lang)}
          </span>
        </div>
      </div>

      {/* Bottom Right Slide Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id || idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-6 bg-brand-gold" : "w-2 bg-white/45 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
