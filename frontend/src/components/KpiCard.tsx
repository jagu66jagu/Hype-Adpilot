"use client";

interface KpiCardProps {
  label: string;
  value: string;
  sub?: string;
  trend?: number; // % change
  accent?: string;
  delay?: number;
}

export default function KpiCard({ label, value, sub, trend, accent = "var(--accent)", delay = 0 }: KpiCardProps) {
  const trendPositive = trend !== undefined && trend >= 0;

  return (
    <div
      className={`animate-fade-up-${delay + 1}`}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "20px 24px",
        position: "relative",
        overflow: "hidden",
        transition: "border-color 0.2s ease",
      }}
    >
      {/* Accent line top */}
      <div style={{
        position: "absolute",
        top: 0, left: 24, right: 24,
        height: 2,
        background: accent,
        borderRadius: "0 0 2px 2px",
        opacity: 0.6,
      }} />

      <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.08em", marginBottom: 12 }}>
        {label.toUpperCase()}
      </div>

      <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 4 }}>
        {value}
      </div>

      {(sub || trend !== undefined) && (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {sub && (
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{sub}</div>
          )}
          {trend !== undefined && (
            <div style={{
              fontSize: 11,
              fontFamily: "Space Mono",
              color: trendPositive ? "var(--accent-3)" : "var(--accent-2)",
              background: trendPositive ? "#6dfab822" : "#fa6d8f22",
              padding: "2px 6px",
              borderRadius: 4,
            }}>
              {trendPositive ? "+" : ""}{trend.toFixed(1)}%
            </div>
          )}
        </div>
      )}
    </div>
  );
}
