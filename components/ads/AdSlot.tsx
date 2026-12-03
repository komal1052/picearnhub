"use client";

import { useEffect, useId, useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getMonetagDirectLink } from "@/lib/ads";

interface AdSlotProps {
  zoneId?: string;
  adKey?: string;
  width?: number;
  height?: number;
}

const DEFAULT_AD_KEY = "2dfcfc831a8670105e30534ff730ad9c";

export default function AdSlot({
  zoneId = "32346376",
  adKey,
  width = 300,
  height = 250,
}: AdSlotProps) {
  const { lang, dict } = useLanguage();
  const slotId = useId();
  const [adState, setAdState] = useState<"loading" | "loaded" | "empty">("loading");

  const resolvedKey = (adKey || DEFAULT_AD_KEY).trim();
  const iframeSrc = `/ad-300x250.html?key=${encodeURIComponent(resolvedKey)}&w=${width}&h=${height}&slot=${encodeURIComponent(slotId)}`;
  const fallbackHref = getMonetagDirectLink();
  const isCompactWidth = width < 220;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as {
        type?: string;
        slot?: string;
        status?: string;
      } | null;

      if (payload?.type !== "PICEARNHUB_AD_STATUS" || payload.slot !== slotId) {
        return;
      }

      if (payload.status === "loaded") {
        setAdState("loaded");
      } else if (payload.status === "empty") {
        setAdState("empty");
      }
    };

    window.addEventListener("message", handleMessage);

    // Safety timeout in case an ad-blocker prevents iframe script from responding
    const timer = window.setTimeout(() => {
      setAdState((prev) => (prev === "loading" ? "empty" : prev));
    }, 4500);

    return () => {
      window.removeEventListener("message", handleMessage);
      window.clearTimeout(timer);
    };
  }, [slotId]);

  return (
    <div className="flex flex-col items-center justify-center overflow-hidden my-1 w-full">
      <span className="text-[9px] uppercase tracking-wider text-brand-muted font-bold mb-1.5 text-center leading-tight">
        {dict.sidebar.adLabel}
      </span>
      <div
        style={{ width: `${width}px`, height: `${height}px` }}
        data-zone-id={zoneId}
        className="relative max-w-full rounded-2xl overflow-hidden bg-brand-bg border border-brand-border flex items-center justify-center"
      >
        <iframe
          src={iframeSrc}
          width={width}
          height={height}
          style={{ border: "none", overflow: "hidden" }}
          scrolling="no"
          title={`Sponsored Banner ${width}x${height}`}
          className={adState === "empty" ? "opacity-0 pointer-events-none" : "opacity-100"}
        />

        {adState === "empty" && (
          <a
            href={fallbackHref}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-br from-[#0F172A] via-[#064E3B] to-[#059669] text-white group hover:brightness-105 transition-all"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-[10px] font-black text-emerald-200">
                <Sparkles className="w-3 h-3" />
                <span>{lang === "bn" ? "স্পন্সর অফার" : "Partner Offer"}</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            </div>

            <div className={isCompactWidth ? "space-y-1.5" : "space-y-2"}>
              <p
                className={`${
                  isCompactWidth ? "text-sm" : "text-base"
                } font-black leading-snug`}
              >
                {lang === "bn"
                  ? "স্পেশাল বোনাস ও পুরস্কার আনলক করুন!"
                  : "Unlock Special Partner Rewards!"}
              </p>
              <p className="text-[11px] text-emerald-100 leading-relaxed">
                {lang === "bn"
                  ? "ভিজিট করে স্পন্সর অফার ও দৈনিক রিওয়ার্ড দেখুন"
                  : "Explore featured sponsor rewards & exclusive offers"}
              </p>
            </div>

            <span className="w-full py-2 px-3 rounded-full bg-gradient-to-r from-brand-gold to-amber-300 text-brand-text font-black text-xs text-center shadow-sm group-hover:scale-[1.02] transition-transform">
              {lang === "bn" ? "অফার দেখুন →" : "Claim Offer →"}
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
