"use client";

import { useLanguage } from "@/components/LanguageProvider";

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
  const { dict } = useLanguage();
  const resolvedKey = (adKey || DEFAULT_AD_KEY).trim();
  const iframeSrc = `/ad-300x250.html?key=${encodeURIComponent(resolvedKey)}&w=${width}&h=${height}`;

  return (
    <div className="flex flex-col items-center justify-center overflow-hidden my-1 w-full">
      <span className="text-[9px] uppercase tracking-wider text-brand-muted font-bold mb-1.5 text-center leading-tight">
        {dict.sidebar.adLabel}
      </span>
      <div
        style={{ width: `${width}px`, height: `${height}px` }}
        data-zone-id={zoneId}
        className="max-w-full rounded-2xl overflow-hidden bg-brand-bg border border-brand-border flex items-center justify-center"
      >
        <iframe
          src={iframeSrc}
          width={width}
          height={height}
          style={{ border: "none", overflow: "hidden" }}
          scrolling="no"
          title={`Sponsored Banner ${width}x${height}`}
        />
      </div>
    </div>
  );
}
