const DEFAULT_ADSTERRA_DIRECT_LINK =
  "https://asiafilm.org/4/2a484ad42c374471ff9da78604cdb7d8";
const DEFAULT_MONETAG_DIRECT_LINK = "https://uplcm.com/4/12400472";

let rotationIndex = 0;

/**
 * Alternates 50/50 between Adsterra and Monetag direct links so each
 * vote/download gate opens a single sponsor tab while balancing both networks.
 */
export function getMonetagDirectLink(): string {
  return (
    process.env.NEXT_PUBLIC_MONETAG_DIRECT_LINK?.trim() ||
    DEFAULT_MONETAG_DIRECT_LINK
  );
}

export function getSponsorDirectLinks(): string[] {
  const adsterra =
    process.env.NEXT_PUBLIC_ADSTERRA_DIRECT_LINK?.trim() ||
    DEFAULT_ADSTERRA_DIRECT_LINK;
  const monetag = getMonetagDirectLink();

  return [adsterra, monetag].filter(Boolean);
}

export function pickNextSponsorDirectLink(): string {
  const links = getSponsorDirectLinks();
  if (links.length === 0) return DEFAULT_MONETAG_DIRECT_LINK;
  const chosen = links[rotationIndex % links.length];
  rotationIndex = (rotationIndex + 1) % links.length;
  return chosen;
}

export function triggerSponsorDirectLink(): void {
  if (typeof window === "undefined") return;
  const url = pickNextSponsorDirectLink();
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
