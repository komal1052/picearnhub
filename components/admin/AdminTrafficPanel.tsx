"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bot,
  Check,
  Copy,
  Globe,
  Link2,
  MonitorSmartphone,
  RefreshCw,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatLocalizedNumber } from "@/lib/formatters";

type Language = "bn" | "en";
type RangeKey = "24h" | "7d" | "30d" | "all";

interface TrafficSummary {
  totalVisits: number;
  uniqueVisitors: number;
  todayVisits: number;
  activeNow: number;
  botVisits: number;
}

interface CountItem {
  label: string;
  count: number;
}

interface CampaignItem {
  campaign: string;
  source: string;
  count: number;
}

interface DailyTrendItem {
  date: string;
  count: number;
}

interface RecentVisitItem {
  id: string;
  path: string;
  visitorId: string;
  source: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  refCode: string | null;
  country: string | null;
  city: string | null;
  deviceType: string;
  browser: string | null;
  os: string | null;
  isBot: boolean;
  ipAddress: string | null;
  createdAt: string;
}

interface TrafficResponse {
  summary: TrafficSummary;
  breakdowns: {
    sources: CountItem[];
    pages: CountItem[];
    countries: CountItem[];
    devices: CountItem[];
    campaigns: CampaignItem[];
    dailyTrend: DailyTrendItem[];
  };
  recentVisits: RecentVisitItem[];
}

export default function AdminTrafficPanel({ lang }: { lang: Language }) {
  const [range, setRange] = useState<RangeKey>("7d");
  const [includeBots, setIncludeBots] = useState(false);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TrafficResponse | null>(null);

  // Marketing UTM Link Builder state
  const [utmPath, setUtmPath] = useState("/");
  const [utmSource, setUtmSource] = useState("facebook");
  const [utmMedium, setUtmMedium] = useState("social");
  const [utmCampaign, setUtmCampaign] = useState("launch_creators");
  const [copiedUtm, setCopiedUtm] = useState(false);

  const loadTraffic = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/traffic?range=${range}&includeBots=${includeBots ? "1" : "0"}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as TrafficResponse;
      setData(json);
    } catch {
      setError(
        lang === "bn"
          ? "ট্রাফিক ডেটা লোড করা যায়নি।"
          : "Failed to load traffic analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [range, includeBots, lang]);

  useEffect(() => {
    loadTraffic();
  }, [loadTraffic]);

  const handleClearBots = async () => {
    setClearing(true);
    try {
      const res = await fetch("/api/admin/traffic?mode=bots", { method: "DELETE" });
      if (res.ok) {
        await loadTraffic();
      }
    } finally {
      setClearing(false);
    }
  };

  const generatedUtmUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://picearnhub.vercel.app";
    const cleanPath = utmPath.startsWith("/") ? utmPath : `/${utmPath}`;
    const url = new URL(cleanPath, origin);
    if (utmSource.trim()) url.searchParams.set("utm_source", utmSource.trim());
    if (utmMedium.trim()) url.searchParams.set("utm_medium", utmMedium.trim());
    if (utmCampaign.trim()) url.searchParams.set("utm_campaign", utmCampaign.trim());
    return url.toString();
  }, [utmPath, utmSource, utmMedium, utmCampaign]);

  const handleCopyUtm = async () => {
    try {
      await navigator.clipboard.writeText(generatedUtmUrl);
      setCopiedUtm(true);
      setTimeout(() => setCopiedUtm(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const maxTrendCount = useMemo(() => {
    if (!data?.breakdowns.dailyTrend.length) return 1;
    return Math.max(1, ...data.breakdowns.dailyTrend.map((d) => d.count));
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Top Filter & Control Bar */}
      <div className="bg-white border border-brand-border rounded-3xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-black text-brand-text flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-purple" />
            <span>
              {lang === "bn"
                ? "লাইভ ট্রাফিক ও ভিজিটর অ্যানালিটিক্স"
                : "Live Traffic & Visitor Analytics"}
            </span>
          </h2>
          <p className="text-xs text-brand-muted mt-0.5">
            {lang === "bn"
              ? "প্রতিটি পেজ ভিজিট, সোর্স, মার্কেটিং ক্যাম্পেইন, দেশ এবং ডিভাইস রিয়েল-টাইমে দেখুন।"
              : "Track every page visit, referrer source, UTM marketing campaign, country, and device in real time."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["24h", "7d", "30d", "all"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                range === key
                  ? "bg-brand-purple text-white shadow-sm"
                  : "bg-brand-bg border border-brand-border text-brand-muted hover:text-brand-text"
              }`}
            >
              {key === "24h"
                ? lang === "bn"
                  ? "২৪ ঘণ্টা"
                  : "24h"
                : key === "7d"
                  ? lang === "bn"
                    ? "৭ দিন"
                    : "7d"
                  : key === "30d"
                    ? lang === "bn"
                      ? "৩০ দিন"
                      : "30d"
                    : lang === "bn"
                      ? "সবসময়"
                      : "All Time"}
            </button>
          ))}

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-bg border border-brand-border text-xs font-bold text-brand-text cursor-pointer">
            <input
              type="checkbox"
              checked={includeBots}
              onChange={(e) => setIncludeBots(e.target.checked)}
              className="accent-brand-purple"
            />
            <Bot className="w-3.5 h-3.5 text-brand-muted" />
            <span>{lang === "bn" ? "বট দেখান" : "Show Bots"}</span>
          </label>

          <button
            type="button"
            onClick={loadTraffic}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-purple/10 text-brand-purple text-xs font-bold hover:bg-brand-purple/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{lang === "bn" ? "রিফ্রেশ" : "Refresh"}</span>
          </button>

          {data && data.summary.botVisits > 0 && (
            <button
              type="button"
              onClick={handleClearBots}
              disabled={clearing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {lang === "bn" ? "বট লগ মুছুন" : "Clear Bots"} (
                {formatLocalizedNumber(data.summary.botVisits, lang)})
              </span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
          {error}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-brand-border rounded-3xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-brand-muted text-[11px] font-bold">
            <span>{lang === "bn" ? "মোট ভিজিট" : "Total Visits"}</span>
            <TrendingUp className="w-4 h-4 text-brand-purple" />
          </div>
          <p className="text-2xl font-black text-brand-text mt-1 font-mono">
            {formatLocalizedNumber(data?.summary.totalVisits ?? 0, lang)}
          </p>
        </div>

        <div className="bg-white border border-brand-border rounded-3xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-brand-muted text-[11px] font-bold">
            <span>{lang === "bn" ? "ইউনিক ভিজিটর" : "Unique Visitors"}</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-brand-text mt-1 font-mono">
            {formatLocalizedNumber(data?.summary.uniqueVisitors ?? 0, lang)}
          </p>
        </div>

        <div className="bg-white border border-brand-border rounded-3xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-brand-muted text-[11px] font-bold">
            <span>{lang === "bn" ? "আজকের ভিজিট" : "Today's Visits"}</span>
            <Activity className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-black text-brand-text mt-1 font-mono">
            {formatLocalizedNumber(data?.summary.todayVisits ?? 0, lang)}
          </p>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-emerald-800 text-[11px] font-bold">
            <span>{lang === "bn" ? "লাইভ (১৫ মি.)" : "Active (15m)"}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <p className="text-2xl font-black text-emerald-900 mt-1 font-mono">
            {formatLocalizedNumber(data?.summary.activeNow ?? 0, lang)}
          </p>
        </div>

        <div className="bg-white border border-brand-border rounded-3xl p-4 shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-brand-muted text-[11px] font-bold">
            <span>{lang === "bn" ? "বট / ক্রলার" : "Bot Hits"}</span>
            <Bot className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-brand-text mt-1 font-mono">
            {formatLocalizedNumber(data?.summary.botVisits ?? 0, lang)}
          </p>
        </div>
      </div>

      {/* 14-Day Trend + Marketing UTM Link Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-brand-border rounded-3xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-brand-text">
            {lang === "bn" ? "গত ১৪ দিনের ট্রাফিক গ্রাফ" : "Last 14 Days Traffic Trend"}
          </h3>
          <div className="h-36 flex items-end gap-1.5 pt-4">
            {(data?.breakdowns.dailyTrend || []).map((day) => {
              const heightPct = Math.max(6, Math.round((day.count / maxTrendCount) * 100));
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                  title={`${day.date}: ${day.count}`}
                >
                  <span className="text-[10px] font-bold text-brand-muted mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {day.count}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-brand-purple/80 hover:bg-brand-purple transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[9px] text-brand-muted mt-1.5 font-mono">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-brand-border rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 border-b border-brand-border pb-2.5">
            <Link2 className="w-4 h-4 text-brand-purple" />
            <h3 className="text-sm font-black text-brand-text">
              {lang === "bn"
                ? "মার্কেটিং UTM লিংক জেনারেটর"
                : "Marketing UTM Link Builder"}
            </h3>
          </div>
          <p className="text-[11px] text-brand-muted leading-relaxed">
            {lang === "bn"
              ? "Facebook, TikTok বা WhatsApp মার্কেটিংয়ে এই লিংক দিলে কোন পোস্ট থেকে কতজন আসছে সব দেখতে পাবেন।"
              : "Share generated UTM links in Facebook, TikTok, or WhatsApp campaigns to track exact post performance."}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-brand-muted block mb-1">
                Target Page
              </label>
              <input
                type="text"
                value={utmPath}
                onChange={(e) => setUtmPath(e.target.value)}
                placeholder="/"
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-brand-muted block mb-1">
                Source (utm_source)
              </label>
              <select
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs font-bold"
              >
                <option value="facebook">Facebook</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
                <option value="instagram">Instagram</option>
                <option value="telegram">Telegram</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-brand-muted block mb-1">
                Medium (utm_medium)
              </label>
              <input
                type="text"
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                placeholder="social / group / reel"
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-brand-muted block mb-1">
                Campaign (utm_campaign)
              </label>
              <input
                type="text"
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                placeholder="december_contest"
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div className="bg-brand-bg border border-brand-border rounded-2xl p-2.5 flex items-center gap-2">
            <code className="text-[11px] font-mono text-brand-text break-all flex-1">
              {generatedUtmUrl}
            </code>
            <button
              type="button"
              onClick={handleCopyUtm}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-brand-purple text-white text-xs font-bold inline-flex items-center gap-1"
            >
              {copiedUtm ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUtm ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Breakdown Grid: Sources, Pages, Countries, Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <BreakdownCard
          title={lang === "bn" ? "ট্রাফিক সোর্স" : "Top Sources"}
          icon={<Globe className="w-4 h-4 text-brand-purple" />}
          items={data?.breakdowns.sources || []}
          lang={lang}
        />
        <BreakdownCard
          title={lang === "bn" ? "জনপ্রিয় পেজ" : "Top Pages"}
          icon={<TrendingUp className="w-4 h-4 text-emerald-600" />}
          items={data?.breakdowns.pages || []}
          lang={lang}
          mono
        />
        <BreakdownCard
          title={lang === "bn" ? "দেশ (Country)" : "Top Countries"}
          icon={<Globe className="w-4 h-4 text-sky-600" />}
          items={data?.breakdowns.countries || []}
          lang={lang}
        />
        <BreakdownCard
          title={lang === "bn" ? "ডিভাইস" : "Devices"}
          icon={<MonitorSmartphone className="w-4 h-4 text-amber-600" />}
          items={data?.breakdowns.devices || []}
          lang={lang}
        />
      </div>

      {/* Active UTM Campaigns */}
      {data && data.breakdowns.campaigns.length > 0 && (
        <div className="bg-white border border-brand-border rounded-3xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-black text-brand-text">
            {lang === "bn" ? "মার্কেটিং ক্যাম্পেইন পারফরম্যান্স" : "Marketing Campaign Performance"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.breakdowns.campaigns.map((c, idx) => (
              <div
                key={`${c.campaign}-${c.source}-${idx}`}
                className="bg-brand-bg border border-brand-border rounded-2xl p-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-black text-brand-text">{c.campaign}</p>
                  <p className="text-[11px] text-brand-muted">Source: {c.source}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-brand-purple/10 text-brand-purple text-xs font-black font-mono">
                  {formatLocalizedNumber(c.count, lang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Every Visit Live Log Table */}
      <div className="bg-white border border-brand-border rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-brand-text">
            {lang === "bn"
              ? "প্রতিটি লাইভ ভিজিট লগ (সর্বশেষ ১০০)"
              : "Live Every-Visit Log (Latest 100)"}
          </h3>
          <span className="text-[11px] text-brand-muted font-bold">
            {formatLocalizedNumber(data?.recentVisits.length ?? 0, lang)}{" "}
            {lang === "bn" ? "টি রেকর্ড" : "records"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-brand-border text-[11px] text-brand-muted uppercase">
                <th className="py-2.5 px-2">{lang === "bn" ? "সময়" : "Time"}</th>
                <th className="py-2.5 px-2">{lang === "bn" ? "পেজ" : "Page"}</th>
                <th className="py-2.5 px-2">{lang === "bn" ? "সোর্স / UTM" : "Source / UTM"}</th>
                <th className="py-2.5 px-2">{lang === "bn" ? "লোকেশন" : "Location"}</th>
                <th className="py-2.5 px-2">{lang === "bn" ? "ডিভাইস / ব্রাউজার" : "Device"}</th>
                <th className="py-2.5 px-2">Visitor / IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {(data?.recentVisits || []).map((v) => (
                <tr key={v.id} className="hover:bg-brand-bg/70">
                  <td className="py-2.5 px-2 whitespace-nowrap text-[11px] text-brand-muted font-mono">
                    {new Date(v.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-2 font-mono font-bold text-brand-text max-w-[200px] truncate">
                    {v.path}
                  </td>
                  <td className="py-2.5 px-2">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="px-2 py-0.5 rounded-full bg-brand-purple/10 text-brand-purple font-bold text-[10px]">
                        {v.source}
                      </span>
                      {v.utmCampaign && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-mono">
                          {v.utmCampaign}
                        </span>
                      )}
                      {v.refCode && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-mono">
                          ref:{v.refCode}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap text-[11px] text-brand-text">
                    {[v.city, v.country].filter(Boolean).join(", ") || "Local / Unknown"}
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap text-[11px] text-brand-muted">
                    {v.deviceType} · {v.browser || "-"} · {v.os || "-"}
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap text-[10px] font-mono text-brand-muted">
                    <div>{v.visitorId.slice(0, 12)}</div>
                    {v.ipAddress && <div>{v.ipAddress}</div>}
                  </td>
                </tr>
              ))}
              {!loading && (!data || data.recentVisits.length === 0) && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-brand-muted font-bold">
                    {lang === "bn"
                      ? "এই সময়ে এখনো কোনো ভিজিট রেকর্ড হয়নি।"
                      : "No page visits recorded in this period yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function BreakdownCard({
  title,
  icon,
  items,
  lang,
  mono = false,
}: {
  title: string;
  icon: React.ReactNode;
  items: CountItem[];
  lang: Language;
  mono?: boolean;
}) {
  return (
    <div className="bg-white border border-brand-border rounded-3xl p-4 shadow-sm space-y-3">
      <div className="flex items-center gap-2 border-b border-brand-border pb-2">
        {icon}
        <h3 className="text-xs font-black text-brand-text">{title}</h3>
      </div>
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-[11px] text-brand-muted font-medium">
            {lang === "bn" ? "কোনো ডেটা নেই" : "No data yet"}
          </p>
        ) : (
          items.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`truncate text-brand-text font-medium ${mono ? "font-mono text-[11px]" : ""}`}
                title={item.label}
              >
                {item.label}
              </span>
              <span className="shrink-0 px-2 py-0.5 rounded-full bg-brand-bg border border-brand-border text-[11px] font-black font-mono text-brand-text">
                {formatLocalizedNumber(item.count, lang)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
