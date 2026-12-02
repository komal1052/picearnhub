"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/LanguageProvider";

const NATIVE_BANNER_KEY = "8864f50d3d19f880a5820ae6f48375d9";
const NATIVE_BANNER_SRC = `https://bicea.org/21/${NATIVE_BANNER_KEY}`;

export default function NativeBannerSlot() {
  const { dict } = useLanguage();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const existing = document.querySelector(`script[src="${NATIVE_BANNER_SRC}"]`);
    if (existing) {
      existing.remove();
    }

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    script.src = NATIVE_BANNER_SRC;
    host.appendChild(script);

    return () => {
      try {
        if (script.parentNode === host) {
          host.removeChild(script);
        }
      } catch {
        // ignore cleanup error
      }
    };
  }, []);

  return (
    <section
      aria-label={dict.sidebar.adLabel}
      className="w-full max-w-[540px] mx-auto bg-white border border-brand-border rounded-2xl p-2.5 md:p-3 shadow-xs overflow-hidden"
    >
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-[10px] uppercase tracking-wider text-brand-muted font-bold">
          {dict.sidebar.adLabel}
        </span>
      </div>
      <div
        ref={hostRef}
        className="w-full min-h-[72px] max-h-[260px] overflow-hidden [&_*]:max-w-full [&_img]:max-h-[110px] [&_img]:object-cover"
      >
        <div id={`container-${NATIVE_BANNER_KEY}`} />
      </div>
    </section>
  );
}
