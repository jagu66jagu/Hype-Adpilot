"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import KpiCard from "@/components/KpiCard";
import PlatformBadge from "@/components/PlatformBadge";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from "recharts";
import { RefreshCw, AlertTriangle, Sparkles, ChevronRight } from "lucide-react";

// Mock client ID — gerçekte URL'den veya seçimden gelecek
const DEFAULT_CLIENT = "demo-client";

function fmt(n: number, prefix = "") {
  if (n >= 1_000_000) return `${prefix}${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${prefix}${(n / 1_000).toFixed(1)}K`;
  return `${prefix}${n.toLocaleString("tr-TR")}`;
}

function fmtCurrency(n: number) {
  return `₺${n.toLocaleString("tr-TR", { maximumFractionDigits: 0 })}`;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--surface-2)", border: "1px solid var(--border)",
      borderRadius: 8, padding: "10px 14px", fontSize: 12,
    }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 6, fontFamily: "Space Mono" }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.color, display: "flex", gap: 8, alignItems: "center" }}>
          <span>{p.name}:</span>
          <span style={{ fontWeight: 700 }}>{fmtCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [trend, setTrend] = useState<any[]>([]);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);

  const clientId = DEFAULT_CLIENT;

  useEffect(() => {
    Promise.all([
      api.summary(clientId),
      api.trend(clientId, "spend"),
      api.anomalies(clientId),
      api.insights(clientId),
    ])
      .then(([s, t, a, i]) => {
        setSummary(s);
        // Trend'i pivot et: date bazlı, platform'lar sütun
        const pivoted: Record<string, any> = {};
        (t as any[]).forEach((row) => {
          if (!pivoted[row.date]) pivoted[row.date] = { date: row.date };
          pivoted[row.date][row.platform] = row.value;
        });
        setTrend(Object.values(pivoted).sort((a, b) => a.date.localeCompare(b.date)));
        setAnomalies(a);
        setInsights(i);
      })
      .catch(() => {
        // Demo mod — API yokken örnek veri göster
        setSummary(DEMO_SUMMARY);
        setTrend(DEMO_TREND);
        setAnomalies(DEMO_ANOMALIES);
        setInsights(DEMO_INSIGHTS);
      })
      .finally(() => setLoading(false));
  }, []);

  const total = summary?.total || {};
  const byPlatform = summary?.by_platform || {};

  const handleSync = async () => {
    setSyncing(true);
    await api.sync(3).catch(() => {});
    setTimeout(() => setSyncing(false), 3000);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: "32px 40px", minHeight: "100vh" }}>

        {/* Header */}
        <div className="animate-fade-up" style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: 36,
        }}>
          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.1em", marginBottom: 6 }}>
              SON 30 GÜN
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text)" }}>
              Genel Bakış
            </h1>
          </div>
          <button
            onClick={handleSync}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 18px",
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 8, color: "var(--text-muted)",
              fontSize: 13, cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <RefreshCw size={14} style={{ animation: syncing ? "spin 1s linear infinite" : "none" }} />
            {syncing ? "Sync..." : "Veri Çek"}
          </button>
        </div>

        {/* KPI Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16, marginBottom: 32,
        }}>
          <KpiCard
            label="Toplam Harcama"
            value={fmtCurrency(total.spend || 0)}
            sub="Tüm platformlar"
            trend={4.2}
            accent="var(--accent)"
            delay={0}
          />
          <KpiCard
            label="Toplam Tıklama"
            value={fmt(total.clicks || 0)}
            sub={`CTR ${((total.clicks || 0) / Math.max(total.impressions || 1, 1) * 100).toFixed(2)}%`}
            trend={-1.8}
            accent="var(--accent-2)"
            delay={1}
          />
          <KpiCard
            label="Dönüşüm"
            value={fmt(total.conversions || 0)}
            sub="Tüm aksiyonlar"
            trend={12.4}
            accent="var(--accent-3)"
            delay={2}
          />
          <KpiCard
            label="Gösterim"
            value={fmt(total.impressions || 0)}
            sub="Tüm kanallar"
            trend={2.1}
            accent="#fa6d8f"
            delay={3}
          />
        </div>

        {/* Chart + Platform Breakdown */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16, marginBottom: 32 }}>

          {/* Spend Trend Chart */}
          <div className="animate-fade-up-2" style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "24px",
          }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.08em", marginBottom: 4 }}>
              GÜNLÜK HARCAMA
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Platform Bazlı Trend</div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4285F4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4285F4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c6dfa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c6dfa" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff0050" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff0050" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-muted)", fontFamily: "Space Mono" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)", fontFamily: "Space Mono" }} tickLine={false} axisLine={false} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="google_ads" name="Google" stroke="#4285F4" fill="url(#gg)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="meta" name="Meta" stroke="#7c6dfa" fill="url(#gm)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="tiktok" name="TikTok" stroke="#ff0050" fill="url(#gt)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Platform Breakdown */}
          <div className="animate-fade-up-3" style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "24px",
          }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.08em", marginBottom: 4 }}>
              PLATFORM
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Dağılım</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {Object.entries(byPlatform).map(([platform, data]: any) => {
                const pct = Math.round((data.spend / (total.spend || 1)) * 100);
                const colors: any = {
                  google_ads: "#4285F4", meta: "#7c6dfa",
                  tiktok: "#ff0050", dv360: "#34A853"
                };
                const color = colors[platform] || "#6b6b8a";
                return (
                  <div key={platform}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <PlatformBadge platform={platform} />
                      <div style={{ fontFamily: "Space Mono", fontSize: 12, color: "var(--text)" }}>
                        {fmtCurrency(data.spend)} <span style={{ color: "var(--text-muted)" }}>({pct}%)</span>
                      </div>
                    </div>
                    <div style={{ height: 4, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.8s ease" }} />
                    </div>
                  </div>
                );
              })}
              {Object.keys(byPlatform).length === 0 && (
                <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", padding: "20px 0" }}>
                  Veri bekleniyor...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Anomalies + Insights */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

          {/* Anomalies */}
          <div className="animate-fade-up-4" style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "24px",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AlertTriangle size={16} color="var(--accent-2)" />
                <span style={{ fontWeight: 700 }}>Anomaliler</span>
              </div>
              {anomalies.length > 0 && (
                <span style={{
                  background: "var(--accent-2)", color: "white",
                  fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 10,
                }}>
                  {anomalies.length}
                </span>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {anomalies.slice(0, 4).map((a: any) => (
                <div key={a.id} style={{
                  padding: "12px 14px",
                  background: "var(--surface-2)", borderRadius: 8,
                  border: "1px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{a.campaign_name}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {a.anomaly_type} · {a.metric}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 11, fontFamily: "Space Mono",
                    color: a.change_pct > 0 ? "var(--accent-2)" : "var(--accent-3)",
                    fontWeight: 700,
                  }}>
                    {a.change_pct > 0 ? "+" : ""}{a.change_pct?.toFixed(0)}%
                  </div>
                </div>
              ))}
              {anomalies.length === 0 && (
                <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", padding: "12px 0" }}>
                  ✅ Aktif anomali yok
                </div>
              )}
            </div>
          </div>

          {/* AI Insights */}
          <div className="animate-fade-up-4" style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "24px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
              <Sparkles size={16} color="var(--accent)" />
              <span style={{ fontWeight: 700 }}>AI Insights</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {insights.slice(0, 3).map((ins: any) => (
                <div key={ins.id} style={{
                  padding: "14px",
                  background: "linear-gradient(135deg, var(--accent-glow), transparent)",
                  border: "1px solid var(--accent)33",
                  borderRadius: 8,
                }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", marginBottom: 6 }}>
                    {ins.period_from} → {ins.period_to}
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--text)" }}>
                    {ins.insight_text}
                  </div>
                </div>
              ))}
              {insights.length === 0 && (
                <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", padding: "12px 0" }}>
                  Henüz insight üretilmedi
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ─── Demo Data (API yokken) ───────────────────────────────────────────────────

const DEMO_SUMMARY = {
  total: { impressions: 4820000, clicks: 127400, spend: 284500, conversions: 3240 },
  by_platform: {
    google_ads: { spend: 142000, clicks: 67000, impressions: 2100000, conversions: 1820, conversion_value: 890000 },
    meta: { spend: 98500, clicks: 43200, impressions: 1980000, conversions: 1120, conversion_value: 560000 },
    tiktok: { spend: 44000, clicks: 17200, impressions: 740000, conversions: 300, conversion_value: 120000 },
  },
};

const genTrend = () => {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split("T")[0],
      google_ads: 3800 + Math.random() * 2000,
      meta: 2800 + Math.random() * 1500,
      tiktok: 1200 + Math.random() * 800,
    });
  }
  return days;
};
const DEMO_TREND = genTrend();

const DEMO_ANOMALIES = [
  { id: 1, campaign_name: "TR | Brand Search", anomaly_type: "cpa_spike", metric: "CPA", change_pct: 38, severity: "high" },
  { id: 2, campaign_name: "Retargeting | Web", anomaly_type: "spend_spike", metric: "Spend", change_pct: 52, severity: "critical" },
  { id: 3, campaign_name: "Meta | Lookalike", anomaly_type: "ctr_drop", metric: "CTR", change_pct: -22, severity: "medium" },
];

const DEMO_INSIGHTS = [
  {
    id: 1, period_from: "2025-03-01", period_to: "2025-03-30",
    insight_text: "Google Brand kampanyalarında CPA %38 arttı. Rakip tekliflerin yükseldiği görülüyor. Teklif stratejisini Target CPA'dan Max Conversions'a geçirmenizi öneririm.",
  },
  {
    id: 2, period_from: "2025-03-15", period_to: "2025-03-30",
    insight_text: "TikTok harcaması düşük ama ROAS en yüksek kanal. Bütçenin %10 daha TikTok'a kayması toplam ROAS'ı 0.4 puan artırabilir.",
  },
];
