const BOT_PATTERN =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|facebot|whatsapp|telegrambot|twitterbot|discordbot|linkedinbot|applebot|bingpreview|headlesschrome|phantomjs|curl\/|wget\/|python-requests|go-http-client|axios\/|postman/i;

const SOURCE_RULES: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /^(m\.|l\.|lm\.|www\.)?facebook\.com$/i, label: "Facebook" },
  { pattern: /^fb\.com$/i, label: "Facebook" },
  { pattern: /^(www\.)?instagram\.com$/i, label: "Instagram" },
  { pattern: /^(www\.)?google\./i, label: "Google" },
  { pattern: /^(www\.)?bing\.com$/i, label: "Bing" },
  { pattern: /^(www\.)?youtube\.com$/i, label: "YouTube" },
  { pattern: /^youtu\.be$/i, label: "YouTube" },
  { pattern: /^(www\.)?tiktok\.com$/i, label: "TikTok" },
  { pattern: /^(t\.co|twitter\.com|x\.com)$/i, label: "X / Twitter" },
  { pattern: /^(web\.|api\.)?whatsapp\.com$/i, label: "WhatsApp" },
  { pattern: /^wa\.me$/i, label: "WhatsApp" },
  { pattern: /^(t\.me|telegram\.org)$/i, label: "Telegram" },
  { pattern: /^(www\.)?pinterest\./i, label: "Pinterest" },
  { pattern: /^(www\.)?linkedin\.com$/i, label: "LinkedIn" },
  { pattern: /^(www\.)?reddit\.com$/i, label: "Reddit" },
  { pattern: /^(www\.)?chatgpt\.com$/i, label: "ChatGPT" },
  { pattern: /^(www\.)?perplexity\.ai$/i, label: "Perplexity" },
];

const UTM_SOURCE_ALIASES: Record<string, string> = {
  fb: "Facebook",
  facebook: "Facebook",
  ig: "Instagram",
  instagram: "Instagram",
  wa: "WhatsApp",
  whatsapp: "WhatsApp",
  yt: "YouTube",
  youtube: "YouTube",
  tt: "TikTok",
  tiktok: "TikTok",
  tg: "Telegram",
  telegram: "Telegram",
  google: "Google",
  x: "X / Twitter",
  twitter: "X / Twitter",
  linkedin: "LinkedIn",
};

export interface ParsedUserAgent {
  deviceType: "Mobile" | "Tablet" | "Desktop" | "Bot";
  browser: string;
  os: string;
  isBot: boolean;
}

export function sanitizePath(rawPath: string | null | undefined): string {
  if (!rawPath || typeof rawPath !== "string") return "/";
  const trimmed = rawPath.trim();
  if (!trimmed) return "/";
  const pathOnly = trimmed.split("?")[0]?.split("#")[0] || "/";
  const normalized = pathOnly.startsWith("/") ? pathOnly : `/${pathOnly}`;
  return normalized.slice(0, 200);
}

export function cleanOptionalText(
  value: string | null | undefined,
  maxLength = 120
): string | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

export function safeDecodeHeader(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    return decodeURIComponent(trimmed).slice(0, 120);
  } catch {
    return trimmed.slice(0, 120);
  }
}

export function classifyTrafficSource(params: {
  utmSource?: string | null;
  referrer?: string | null;
  refCode?: string | null;
  siteHost?: string | null;
}): string {
  const utm = cleanOptionalText(params.utmSource, 60)?.toLowerCase();
  if (utm) {
    if (UTM_SOURCE_ALIASES[utm]) return UTM_SOURCE_ALIASES[utm];
    return utm.charAt(0).toUpperCase() + utm.slice(1);
  }

  const refRaw = cleanOptionalText(params.referrer, 400);
  if (refRaw) {
    try {
      const host = new URL(refRaw).hostname.toLowerCase();
      const normalizedSiteHost = params.siteHost?.toLowerCase().replace(/:\d+$/, "");
      if (normalizedSiteHost && (host === normalizedSiteHost || host.endsWith(`.${normalizedSiteHost}`))) {
        return params.refCode ? "Referral Link" : "Direct";
      }
      for (const rule of SOURCE_RULES) {
        if (rule.pattern.test(host)) return rule.label;
      }
      return host.replace(/^www\./, "").slice(0, 60);
    } catch {
      return "Referral";
    }
  }

  if (cleanOptionalText(params.refCode, 40)) {
    return "Referral Link";
  }

  return "Direct";
}

export function parseUserAgent(uaRaw: string | null | undefined): ParsedUserAgent {
  const ua = (uaRaw || "").trim();
  if (!ua) {
    return { deviceType: "Desktop", browser: "Unknown", os: "Unknown", isBot: false };
  }

  const isBot = BOT_PATTERN.test(ua);

  let deviceType: ParsedUserAgent["deviceType"] = "Desktop";
  if (isBot) {
    deviceType = "Bot";
  } else if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/mobile|iphone|ipod|android.*mobile|opera mini|iemobile/i.test(ua)) {
    deviceType = "Mobile";
  }

  let browser = "Other";
  if (isBot) browser = "Bot / Crawler";
  else if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/samsungbrowser/i.test(ua)) browser = "Samsung";
  else if (/fbav|fban/i.test(ua)) browser = "Facebook App";
  else if (/instagram/i.test(ua)) browser = "Instagram App";
  else if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = "Safari";

  let os = "Other";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return { deviceType, browser, os, isBot };
}
