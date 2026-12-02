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
      className="w-full bg-white border border-brand-border rounded-3xl p-3 md:p-3.5 shadow-xs overflow-hidden"
    >
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-[10px] uppercase tracking-wider text-brand-muted font-bold">
          {dict.sidebar.adLabel}
        </span>
      </div>
      <div ref={hostRef} className="w-full min-h-[84px] overflow-hidden">
        <div id={`container-${NATIVE_BANNER_KEY}`} className="w-full" />
      </div>
    </section>
  );
}
