const PLATFORM_CONFIG: Record<string, { label: string; color: string }> = {
  google_ads: { label: "Google", color: "#4285F4" },
  meta: { label: "Meta", color: "#1877F2" },
  tiktok: { label: "TikTok", color: "#ff0050" },
  dv360: { label: "DV360", color: "#34A853" },
  dooh: { label: "DOOH", color: "#FF6B35" },
};

export default function PlatformBadge({ platform }: { platform: string }) {
  const config = PLATFORM_CONFIG[platform] || { label: platform, color: "#6b6b8a" };
  return (
    <span style={{
      fontSize: 10,
      fontFamily: "Space Mono",
      fontWeight: 700,
      letterSpacing: "0.06em",
      padding: "3px 8px",
      borderRadius: 4,
      background: config.color + "22",
      color: config.color,
      border: `1px solid ${config.color}44`,
    }}>
      {config.label.toUpperCase()}
    </span>
  );
}
