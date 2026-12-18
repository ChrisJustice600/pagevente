export const CAMPAIGN_SOURCES = ["facebook", "instagram", "tiktok", "whatsapp", "sms", "autre"] as const;
export const SLUG_RE = /^[a-z0-9_-]+$/;

const SOURCE_LABELS: Record<string, string> = {
  meta: "Meta Ads", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok",
  whatsapp: "WhatsApp", sms: "SMS", direct: "Direct", autre: "Autre",
};
/** Display label for an orders.source / utm_source value; unknown values are shown as-is. */
export const sourceLabel = (s: string) => SOURCE_LABELS[s.toLowerCase()] ?? s;
