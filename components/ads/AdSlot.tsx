"use client";

import { useLanguage } from "@/components/LanguageProvider";

interface AdSlotProps {
  zoneId?: string;
  width?: number;
  height?: number;
}

export default function AdSlot({
  zoneId = "32346376",
  width = 300,
  height = 250,
}: AdSlotProps) {
  const { dict } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center overflow-hidden my-1 w-full">
      <span className="text-[10px] uppercase tracking-wider text-brand-muted font-bold mb-1.5">
        {dict.sidebar.adLabel}
      </span>
      <div
        style={{ width: `${width}px`, height: `${height}px` }}
        data-zone-id={zoneId}
        className="max-w-full rounded-2xl overflow-hidden bg-brand-bg border border-brand-border flex items-center justify-center"
      >
        <iframe
          src="/ad-300x250.html"
          width={width}
          height={height}
          style={{ border: "none", overflow: "hidden" }}
          scrolling="no"
          title="Adsterra 300x250"
        />
      </div>
    </div>
  );
}
