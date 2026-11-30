// ইংরেজি সংখ্যাকে বাংলায় রূপান্তর
export function toBengaliNumber(num: number | string | undefined | null): string {
  if (num === undefined || num === null) return "০";
  const bengaliDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/[0-9]/g, (digit) => bengaliDigits[parseInt(digit, 10)]);
}

export function formatLocalizedNumber(num: number | string | undefined | null, lang: "bn" | "en"): string {
  if (num === undefined || num === null) return lang === "bn" ? "০" : "0";
  const numeric = typeof num === "number" ? num : Number(num);
  const formatted = Number.isFinite(numeric) ? numeric.toLocaleString("en-US") : String(num);
  return lang === "bn" ? toBengaliNumber(formatted) : formatted;
}

// টাকার ফরম্যাটার (৳)
export function formatTaka(amount: number | string | undefined | null): string {
  if (!amount) return "৳০";
  return `৳${toBengaliNumber(amount)}`;
}

// তারিখকে বাংলায় রূপান্তর (যেমন: ১২ নভেম্বর, ২০২৬)
export function toBengaliDate(dateInput: Date | string | undefined | null): string {
  if (!dateInput) return "চলমান";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "চলমান";

  const months = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
  ];

  const day = toBengaliNumber(date.getDate());
  const month = months[date.getMonth()];
  const year = toBengaliNumber(date.getFullYear());

  return `${day} ${month}, ${year}`;
}

export function formatLocalizedDate(dateInput: Date | string | undefined | null, lang: "bn" | "en"): string {
  if (lang === "bn") return toBengaliDate(dateInput);
  if (!dateInput) return "Ongoing";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "Ongoing";
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

export function resolveDownloadImageUrl(
  photo: { imageUrl?: string | null; variants?: { tier: string; storageKey: string }[] } | null | undefined,
  tier: "720P_WM" | "720P_CLEAN" | "1080P" | "2K",
  fallbackUrl: string
): string {
  const variants = Array.isArray(photo?.variants) ? photo.variants : [];
  const preferredOrder =
    tier === "720P_WM" || tier === "720P_CLEAN"
      ? ["RES_720P", "RES_1080P"]
      : tier === "2K"
      ? ["RES_2K", "RES_1080P", "RES_720P"]
      : ["RES_1080P", "RES_2K", "RES_720P"];

  for (const targetTier of preferredOrder) {
    const match = variants.find((v) => v.tier === targetTier && v.storageKey);
    if (match?.storageKey) return match.storageKey;
  }
  return photo?.imageUrl || fallbackUrl;
}
