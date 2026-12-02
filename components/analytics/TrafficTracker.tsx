"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const VISITOR_KEY = "picearnhub_vid";
const SESSION_SENT_KEY = "picearnhub_last_track";

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_KEY, generated);
    return generated;
  } catch {
    return "visitor_session";
  }
}

function TrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSentRef = useRef<string>("");

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const searchStr = searchParams.toString();
    const visitKey = `${pathname}?${searchStr}`;
    const now = Date.now();

    if (lastSentRef.current === visitKey) return;
    lastSentRef.current = visitKey;

    // Avoid duplicate re-logs within 15 seconds for identical route refresh spam
    try {
      const prevRaw = sessionStorage.getItem(SESSION_SENT_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as { key?: string; ts?: number };
        if (prev.key === visitKey && typeof prev.ts === "number" && now - prev.ts < 15000) {
          return;
        }
      }
      sessionStorage.setItem(SESSION_SENT_KEY, JSON.stringify({ key: visitKey, ts: now }));
    } catch {
      // ignore storage errors
    }

    const visitorId = getOrCreateVisitorId();
    const payload = {
      path: pathname,
      visitorId,
      referrer: typeof document !== "undefined" ? document.referrer || "" : "",
      utmSource: searchParams.get("utm_source") || undefined,
      utmMedium: searchParams.get("utm_medium") || undefined,
      utmCampaign: searchParams.get("utm_campaign") || undefined,
      refCode: searchParams.get("ref") || undefined,
    };

    const json = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([json], { type: "application/json" });
      const ok = navigator.sendBeacon("/api/track", blob);
      if (ok) return;
    }

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: json,
      keepalive: true,
    }).catch(() => {});
  }, [pathname, searchParams]);

  return null;
}

export default function TrafficTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}
