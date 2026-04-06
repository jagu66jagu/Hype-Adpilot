"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import {
  AlertTriangle, AlertCircle, Info, CheckCircle2,
  Filter, ChevronDown, ChevronRight, X,
  Clock, TrendingDown, TrendingUp, Zap,
  Target, Eye, BellOff, UserPlus, StickyNote,
  BarChart2, ArrowRight, Sparkles
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Severity = "critical" | "high" | "medium" | "low";
type Status = "active" | "resolved" | "snoozed" | "ignored";

interface Anomaly {
  id: string;
  title: string;
  area: string;
  platform: string;
  market: string;
  type: string;
  severity: Severity;
  status: Status;
  metrics: { label: string; value: string; direction: "up" | "down" | "neutral" }[];
  detectedAt: string;
  confidence: number;
  diagnosis: string;
  action: string;
  tags: string[];
  blastRadius: { campaigns: number; spend: number; conversions: number };
  relatedInsights?: string[];
  timeline?: { time: string; event: string }[];
  sparkline?: number[];
}

// ─── Demo Data ────────────────────────────────────────────────────────────────

const ANOMALIES: Anomaly[] = [
  {
    id: "1",
    title: "TR | Brand Search CPA Spike",
    area: "Google Search · Turkey · Brand",
    platform: "google_ads",
    market: "TR",
    type: "CPA Spike",
    severity: "critical",
    status: "active",
    metrics: [
      { label: "CPA", value: "+38%", direction: "up" },
      { label: "Conversions", value: "-14%", direction: "down" },
      { label: "Spend", value: "+11%", direction: "up" },
    ],
    detectedAt: "2 saat önce",
    confidence: 94,
    diagnosis: "Rakip teklif baskısı artarken CTR düşüyor. Son 3 günde CPC %22 yükseldi, mevcut RSA asset'leri alaka düzeyini koruyamıyor.",
    action: "Brand query segmentation gözden geçir, search terms raporu incele, RSA asset'lerini yenile, bid constraint'leri kontrol et.",
    tags: ["Auction pressure", "Efficiency decline", "Budget risk"],
    blastRadius: { campaigns: 3, spend: 42000, conversions: 87 },
    relatedInsights: ["Google Brand maliyet baskısı yükseliyor"],
    timeline: [
      { time: "48s önce", event: "CPC %8 artışı başladı" },
      { time: "36s önce", event: "CTR %5 geriledi" },
      { time: "24s önce", event: "CPA threshold aşıldı" },
      { time: "2s önce", event: "Anomali kritik seviyeye ulaştı" },
    ],
    sparkline: [42, 45, 44, 48, 52, 58, 61, 67, 72, 78],
  },
  {
    id: "2",
    title: "Meta Prospecting Creative Fatigue",
    area: "Meta Ads · TR+EU · Prospecting",
    platform: "meta",
    market: "EU",
    type: "CTR Drop",
    severity: "high",
    status: "active",
    metrics: [
      { label: "CTR", value: "-22%", direction: "down" },
      { label: "Frequency", value: "+41%", direction: "up" },
      { label: "CPM", value: "+18%", direction: "up" },
    ],
    detectedAt: "5 saat önce",
    confidence: 88,
    diagnosis: "Frequency 4.2'ye ulaştı, aynı kreatifler 3 haftadır döngüde. Kullanıcı yorgunluğu CTR'ı etkiliyor, CPM yükseliyor.",
    action: "Yeni creative set test et, frequency cap düşür, audience rotation başlat, DPA varsa feed quality kontrol et.",
    tags: ["Creative fatigue", "Volume instability", "Efficiency decline"],
    blastRadius: { campaigns: 5, spend: 28500, conversions: 143 },
    relatedInsights: ["Meta creative verimliliği azalıyor"],
    timeline: [
      { time: "7g önce", event: "Frequency 3.0'ı geçti" },
      { time: "5g önce", event: "CTR ilk düşüş sinyali" },
      { time: "2g önce", event: "CPM artışı başladı" },
      { time: "5s önce", event: "Anomali high seviyeye çıktı" },
    ],
    sparkline: [82, 80, 77, 74, 70, 65, 62, 58, 55, 52],
  },
  {
    id: "3",
    title: "Google Non-Brand Conversion Drop",
    area: "Google Search · All Markets · Non-Brand",
    platform: "google_ads",
    market: "ALL",
    type: "Conversion Drop",
    severity: "high",
    status: "active",
    metrics: [
      { label: "CVR", value: "-31%", direction: "down" },
      { label: "Clicks", value: "+4%", direction: "up" },
      { label: "Revenue", value: "-28%", direction: "down" },
    ],
    detectedAt: "8 saat önce",
    confidence: 79,
    diagnosis: "Tıklama hacmi stabil ama dönüşüm sert düştü. Muhtemel landing page sorunu veya tracking mismatch. Analytics ile cross-check gerekiyor.",
    action: "Landing page load speed kontrol et, conversion tag audit yap, GA4 ile karşılaştır, A/B test varsa gözden geçir.",
    tags: ["Tracking risk", "Landing page issue", "Attribution issue"],
    blastRadius: { campaigns: 8, spend: 67000, conversions: 210 },
    relatedInsights: [],
    timeline: [
      { time: "10s önce", event: "CVR %10 düşüş" },
      { time: "8s önce", event: "Anomali high seviyeye çıktı" },
    ],
    sparkline: [90, 88, 91, 87, 82, 75, 68, 62, 58, 55],
  },
  {
    id: "4",
    title: "TikTok Spend Pacing Risk",
    area: "TikTok Ads · TR · All Campaigns",
    platform: "tiktok",
    market: "TR",
    type: "Spend Pacing",
    severity: "medium",
    status: "active",
    metrics: [
      { label: "Pacing", value: "-34%", direction: "down" },
      { label: "Delivery", value: "62%", direction: "neutral" },
      { label: "Budget left", value: "₺18K", direction: "neutral" },
    ],
    detectedAt: "3 saat önce",
    confidence: 82,
    diagnosis: "Kampanya günlük bütçenin %62'sinde kalıyor. Ay sonuna 4 gün var, mevcut tempo ile ₺18K harcama riski var.",
    action: "Bid floor'u kontrol et, audience daralmış mı incele, creative sayısını artır, gün bölümü kısıtlaması var mı bak.",
    tags: ["Budget risk", "Delivery issue"],
    blastRadius: { campaigns: 2, spend: 18000, conversions: 45 },
    relatedInsights: [],
    timeline: [
      { time: "3g önce", event: "Delivery %80 altına düştü" },
      { time: "1g önce", event: "Pacing risk threshold aşıldı" },
    ],
    sparkline: [95, 91, 88, 82, 78, 72, 68, 65, 63, 62],
  },
  {
    id: "5",
    title: "PMax Impression Share Collapse",
    area: "Google PMax · TR · E-commerce",
    platform: "google_ads",
    market: "TR",
    type: "Impression Collapse",
    severity: "medium",
    status: "active",
    metrics: [
      { label: "Imp. Share", value: "-41%", direction: "down" },
      { label: "Lost IS (Rank)", value: "+38%", direction: "up" },
      { label: "ROAS", value: "-19%", direction: "down" },
    ],
    detectedAt: "12 saat önce",
    confidence: 71,
    diagnosis: "PMax impression share ciddi düştü. Rank kaybı ağırlıklı — muhtemelen teklif yetersizliği veya asset kalite düşüşü.",
    action: "Asset group kalite skorlarını kontrol et, target ROAS hedefini revize et, asset çeşitliliğini artır.",
    tags: ["Auction pressure", "Efficiency decline"],
    blastRadius: { campaigns: 1, spend: 31000, conversions: 98 },
    relatedInsights: [],
    timeline: [
      { time: "14s önce", event: "IS %70 altına düştü" },
      { time: "12s önce", event: "Anomali medium seviyeye çıktı" },
    ],
    sparkline: [88, 85, 80, 75, 68, 62, 57, 52, 48, 45],
  },
  {
    id: "6",
    title: "Conversion Tracking Mismatch",
    area: "Google Ads · Meta · All",
    platform: "google_ads",
    market: "ALL",
    type: "Tracking Anomaly",
    severity: "low",
    status: "active",
    metrics: [
      { label: "GA4 vs Ads diff", value: "+27%", direction: "up" },
      { label: "Duplicate rate", value: "~12%", direction: "neutral" },
    ],
    detectedAt: "1 gün önce",
    confidence: 65,
    diagnosis: "Google Ads conversion sayısı GA4'ten %27 fazla. Muhtemel duplicate conversion tag veya cross-channel attribution overlap.",
    action: "Tag audit yap, floodlight kontrol et, GA4 import kurulu ise çift sayım oluyor olabilir.",
    tags: ["Tracking risk", "Attribution issue"],
    blastRadius: { campaigns: 12, spend: 0, conversions: 0 },
    relatedInsights: [],
    timeline: [
      { time: "3g önce", event: "Fark %15 olarak başladı" },
      { time: "1g önce", event: "Fark %27'ye çıktı" },
    ],
    sparkline: [102, 105, 108, 112, 118, 122, 125, 127, 128, 127],
  },
];

// ─── Config ───────────────────────────────────────────────────────────────────

const SEVERITY_CONFIG = {
  critical: { label: "Critical", color: "#ff3b5c", bg: "#ff3b5c18", glow: "0 0 20px #ff3b5c44", icon: AlertCircle },
  high: { label: "High", color: "#ff6b35", bg: "#ff6b3518", glow: "0 0 12px #ff6b3533", icon: AlertTriangle },
  medium: { label: "Medium", color: "#f0b429", bg: "#f0b42918", glow: "none", icon: AlertTriangle },
  low: { label: "Low", color: "#6b8aff", bg: "#6b8aff18", glow: "none", icon: Info },
};

const PLATFORM_CONFIG: Record<string, { label: string; color: string }> = {
  google_ads: { label: "Google", color: "#4285F4" },
  meta: { label: "Meta", color: "#7c6dfa" },
  tiktok: { label: "TikTok", color: "#ff0050" },
};

// ─── Sub Components ───────────────────────────────────────────────────────────

function SummaryCard({ label, value, sub, color = "var(--accent)" }: any) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 10, padding: "16px 20px", flex: 1,
    }}>
      <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--text-muted)", letterSpacing: "0.08em", marginBottom: 8 }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color, marginBottom: 2 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{sub}</div>}
    </div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data), min = Math.min(...data);
  const h = 32, w = 80;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min + 1)) * h;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  const color = value >= 85 ? "var(--accent-3)" : value >= 70 ? "var(--accent)" : "#f0b429";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 60, height: 4, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 10, fontFamily: "Space Mono", color }}>{value}%</span>
    </div>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <span style={{
      fontSize: 10, fontFamily: "Space Mono",
      padding: "3px 8px", borderRadius: 4,
      background: "var(--surface-2)",
      border: "1px solid var(--border)",
      color: "var(--text-muted)",
    }}>{label}</span>
  );
}

function BlastRadius({ data }: { data: Anomaly["blastRadius"] }) {
  return (
    <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
      {[
        { label: "Kampanya", value: data.campaigns },
        { label: "Etki. Spend", value: `₺${(data.spend / 1000).toFixed(0)}K` },
        { label: "Conv. Risk", value: data.conversions },
      ].map(({ label, value }) => (
        <div key={label} style={{
          background: "var(--surface-2)", border: "1px solid var(--border)",
          borderRadius: 6, padding: "6px 12px", textAlign: "center",
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--accent-2)" }}>{value}</div>
          <div style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "Space Mono" }}>{label.toUpperCase()}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Detail Drawer ────────────────────────────────────────────────────────────

function DetailDrawer({ anomaly, onClose }: { anomaly: Anomaly; onClose: () => void }) {
  const sev = SEVERITY_CONFIG[anomaly.severity];
  return (
    <div style={{
      position: "fixed", right: 0, top: 0, bottom: 0, width: 440,
      background: "var(--surface)", borderLeft: "1px solid var(--border)",
      zIndex: 200, overflowY: "auto", padding: "28px 28px",
      animation: "slideIn 0.2s ease",
    }}>
      <style>{`@keyframes slideIn { from { transform: translateX(40px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: sev.bg, border: `1px solid ${sev.color}44`,
            borderRadius: 6, padding: "4px 10px", marginBottom: 10,
            boxShadow: sev.glow,
          }}>
            <sev.icon size={12} color={sev.color} />
            <span style={{ fontSize: 10, fontFamily: "Space Mono", color: sev.color, fontWeight: 700 }}>
              {sev.label.toUpperCase()}
            </span>
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.3 }}>{anomaly.title}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{anomaly.area}</div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}>
          <X size={18} />
        </button>
      </div>

      {/* Metrics */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {anomaly.metrics.map((m) => (
          <div key={m.label} style={{
            flex: 1, background: "var(--surface-2)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "10px 12px",
          }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>{m.label}</div>
            <div style={{
              fontSize: 18, fontWeight: 800,
              color: m.direction === "up" ? (m.label === "CPA" || m.label === "CPM" || m.label === "Frequency" || m.label === "Spend" ? "var(--accent-2)" : "var(--accent-3)") :
                m.direction === "down" ? "var(--accent-2)" : "var(--text)",
            }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Sparkline */}
      {anomaly.sparkline && (
        <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, padding: "14px 16px", marginBottom: 16 }}>
          <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--text-muted)", marginBottom: 8 }}>TREND</div>
          <svg width="100%" height="48" viewBox="0 0 380 48" preserveAspectRatio="none">
            {(() => {
              const d = anomaly.sparkline!;
              const max = Math.max(...d), min = Math.min(...d);
              const pts = d.map((v, i) => {
                const x = (i / (d.length - 1)) * 380;
                const y = 48 - ((v - min) / (max - min + 1)) * 48;
                return `${x},${y}`;
              }).join(" ");
              return <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />;
            })()}
          </svg>
        </div>
      )}

      {/* Diagnosis */}
      <div style={{ background: "var(--accent-glow)", border: "1px solid var(--accent)33", borderRadius: 8, padding: "14px 16px", marginBottom: 16 }}>
        <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--accent)", marginBottom: 6 }}>AI DIAGNOSIS</div>
        <div style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text)" }}>{anomaly.diagnosis}</div>
        <div style={{ marginTop: 8 }}>
          <ConfidenceMeter value={anomaly.confidence} />
        </div>
      </div>

      {/* Action */}
      <div style={{ background: "#6dfab818", border: "1px solid #6dfab833", borderRadius: 8, padding: "14px 16px", marginBottom: 16 }}>
        <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--accent-3)", marginBottom: 6 }}>RECOMMENDED ACTION</div>
        <div style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text)" }}>{anomaly.action}</div>
      </div>

      {/* Blast Radius */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--text-muted)", marginBottom: 8 }}>BLAST RADIUS</div>
        <BlastRadius data={anomaly.blastRadius} />
      </div>

      {/* Tags */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 20 }}>
        {anomaly.tags.map(t => <Tag key={t} label={t} />)}
      </div>

      {/* Timeline */}
      {anomaly.timeline && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--text-muted)", marginBottom: 10 }}>TIMELINE</div>
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            {anomaly.timeline.map((t, i) => (
              <div key={i} style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: -20, top: 4, width: 6, height: 6, borderRadius: "50%", background: i === anomaly.timeline!.length - 1 ? "var(--accent)" : "var(--border-hover)" }} />
                <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--text-muted)", marginBottom: 2 }}>{t.time}</div>
                <div style={{ fontSize: 12, color: "var(--text)" }}>{t.event}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--border)", paddingTop: 16 }}>
        {[
          { icon: CheckCircle2, label: "Resolved olarak işaretle", color: "var(--accent-3)" },
          { icon: BellOff, label: "Snooze (24 saat)", color: "var(--text-muted)" },
          { icon: Eye, label: "Ignore", color: "var(--text-muted)" },
          { icon: UserPlus, label: "Takıma ata", color: "var(--accent)" },
          { icon: StickyNote, label: "Not ekle", color: "var(--text-muted)" },
        ].map(({ icon: Icon, label, color }) => (
          <button key={label} style={{
            display: "flex", alignItems: "center", gap: 10,
            background: "var(--surface-2)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "10px 14px", cursor: "pointer",
            color, fontSize: 13, textAlign: "left",
          }}>
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Anomaly Card ─────────────────────────────────────────────────────────────

function AnomalyCard({ anomaly, onClick }: { anomaly: Anomaly; onClick: () => void }) {
  const sev = SEVERITY_CONFIG[anomaly.severity];
  const plat = PLATFORM_CONFIG[anomaly.platform];

  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--surface)", border: `1px solid ${sev.color}33`,
        borderRadius: 12, padding: "20px 24px",
        cursor: "pointer", transition: "all 0.2s ease",
        boxShadow: sev.glow,
        position: "relative", overflow: "hidden",
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = sev.color + "66")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = sev.color + "33")}
    >
      {/* Severity bar */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: sev.color, borderRadius: "12px 0 0 12px" }} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ flex: 1, paddingRight: 16 }}>
          {/* Severity + Platform */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              background: sev.bg, border: `1px solid ${sev.color}44`,
              borderRadius: 5, padding: "3px 8px",
            }}>
              <sev.icon size={10} color={sev.color} />
              <span style={{ fontSize: 9, fontFamily: "Space Mono", color: sev.color, fontWeight: 700 }}>
                {sev.label.toUpperCase()}
              </span>
            </div>
            <span style={{
              fontSize: 9, fontFamily: "Space Mono", fontWeight: 700,
              padding: "3px 8px", borderRadius: 5,
              background: plat.color + "22", color: plat.color,
              border: `1px solid ${plat.color}44`,
            }}>{plat.label.toUpperCase()}</span>
            <span style={{ fontSize: 9, fontFamily: "Space Mono", color: "var(--text-dim)" }}>
              {anomaly.type.toUpperCase()}
            </span>
          </div>

          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{anomaly.title}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{anomaly.area}</div>
        </div>

        {/* Sparkline */}
        {anomaly.sparkline && <Sparkline data={anomaly.sparkline} />}
      </div>

      {/* Metrics */}
      <div style={{ display: "flex", gap: 16, marginBottom: 14 }}>
        {anomaly.metrics.map((m) => (
          <div key={m.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {m.direction === "up" ? <TrendingUp size={12} color={m.label === "CPA" || m.label === "CPM" || m.label === "Frequency" || m.label === "Spend" ? "var(--accent-2)" : "var(--accent-3)"} /> :
              m.direction === "down" ? <TrendingDown size={12} color="var(--accent-2)" /> : null}
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{m.value}</span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.label}</span>
          </div>
        ))}
      </div>

      {/* Diagnosis preview */}
      <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {anomaly.diagnosis}
      </div>

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {anomaly.tags.slice(0, 2).map(t => <Tag key={t} label={t} />)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <ConfidenceMeter value={anomaly.confidence} />
          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--text-dim)" }}>
            <Clock size={10} />
            {anomaly.detectedAt}
          </div>
          <ChevronRight size={14} color="var(--text-dim)" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AnomaliesPage() {
  const [selected, setSelected] = useState<Anomaly | null>(null);
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [onlyCritical, setOnlyCritical] = useState(false);

  const active = ANOMALIES.filter(a => a.status === "active");
  const critical = active.filter(a => a.severity === "critical");

  const filtered = active.filter(a => {
    if (onlyCritical && a.severity !== "critical") return false;
    if (severityFilter !== "all" && a.severity !== severityFilter) return false;
    if (platformFilter !== "all" && a.platform !== platformFilter) return false;
    return true;
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: "32px 40px", position: "relative" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.1em", marginBottom: 6 }}>
            PERFORMANCE CONTROL CENTER
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>Anomaliler</h1>
            {critical.length > 0 && (
              <div style={{
                background: "#ff3b5c", color: "white",
                fontSize: 12, fontWeight: 800, padding: "3px 10px",
                borderRadius: 20, boxShadow: "0 0 12px #ff3b5c66",
                animation: "pulse 2s infinite",
              }}>
                {critical.length} KRİTİK
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
          <SummaryCard label="Aktif Anomali" value={active.length} sub="Çözüm bekliyor" color="var(--text)" />
          <SummaryCard label="Kritik" value={critical.length} sub="Acil müdahale" color="#ff3b5c" />
          <SummaryCard label="Son 24s Yeni" value={3} sub="Bugün oluştu" color="#f0b429" />
          <SummaryCard label="Etkilenen Spend" value="₺168K" sub="Risk altında" color="var(--accent-2)" />
          <SummaryCard label="Önerilen Aksiyon" value={active.length} sub="Bugün yapılmalı" color="var(--accent)" />
        </div>

        {/* Filters */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          marginBottom: 24, flexWrap: "wrap",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-muted)", fontSize: 12 }}>
            <Filter size={13} />
            Filtrele:
          </div>

          {/* Severity */}
          {["all", "critical", "high", "medium", "low"].map(s => (
            <button key={s} onClick={() => setSeverityFilter(s)} style={{
              padding: "5px 12px", borderRadius: 6, fontSize: 11,
              fontFamily: "Space Mono", cursor: "pointer",
              background: severityFilter === s ? "var(--accent)" : "var(--surface)",
              color: severityFilter === s ? "white" : "var(--text-muted)",
              border: `1px solid ${severityFilter === s ? "var(--accent)" : "var(--border)"}`,
            }}>{s.toUpperCase()}</button>
          ))}

          <div style={{ width: 1, height: 20, background: "var(--border)" }} />

          {/* Platform */}
          {["all", "google_ads", "meta", "tiktok"].map(p => (
            <button key={p} onClick={() => setPlatformFilter(p)} style={{
              padding: "5px 12px", borderRadius: 6, fontSize: 11,
              fontFamily: "Space Mono", cursor: "pointer",
              background: platformFilter === p ? "var(--surface-2)" : "var(--surface)",
              color: platformFilter === p ? "var(--text)" : "var(--text-muted)",
              border: `1px solid ${platformFilter === p ? "var(--border-hover)" : "var(--border)"}`,
            }}>{p === "all" ? "ALL" : p === "google_ads" ? "GOOGLE" : p.toUpperCase()}</button>
          ))}

          <div style={{ width: 1, height: 20, background: "var(--border)" }} />

          {/* Quick toggle */}
          <button onClick={() => setOnlyCritical(!onlyCritical)} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "5px 12px", borderRadius: 6, fontSize: 11,
            fontFamily: "Space Mono", cursor: "pointer",
            background: onlyCritical ? "#ff3b5c22" : "var(--surface)",
            color: onlyCritical ? "#ff3b5c" : "var(--text-muted)",
            border: `1px solid ${onlyCritical ? "#ff3b5c44" : "var(--border)"}`,
          }}>
            <Zap size={10} />
            ONLY CRITICAL
          </button>
        </div>

        {/* Anomaly List */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingRight: selected ? 460 : 0, transition: "padding 0.2s ease" }}>
          {filtered.length === 0 ? (
            <div style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 12, padding: "48px", textAlign: "center",
            }}>
              <CheckCircle2 size={32} color="var(--accent-3)" style={{ margin: "0 auto 12px" }} />
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Kritik anomali yok</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Tüm platformlar normal aralıkta seyrediyor.</div>
            </div>
          ) : (
            filtered.map(a => (
              <AnomalyCard key={a.id} anomaly={a} onClick={() => setSelected(selected?.id === a.id ? null : a)} />
            ))
          )}
        </div>

        {/* Detail Drawer */}
        {selected && <DetailDrawer anomaly={selected} onClose={() => setSelected(null)} />}

        {/* Backdrop */}
        {selected && (
          <div onClick={() => setSelected(null)} style={{
            position: "fixed", inset: 0, zIndex: 150,
            background: "transparent",
          }} />
        )}

        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
          }
        `}</style>
      </main>
    </div>
  );
}
