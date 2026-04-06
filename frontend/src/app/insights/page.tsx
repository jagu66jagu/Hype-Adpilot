"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import {
  Sparkles, TrendingUp, TrendingDown, AlertTriangle,
  Target, Zap, BarChart2, ChevronRight, ArrowRight,
  Brain, Shield, Lightbulb, DollarSign, Users, Layers
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Confidence = "high" | "medium" | "exploratory";
type InsightType = "driver" | "risk" | "opportunity" | "action" | "executive" | "causal";

interface Insight {
  id: string;
  title: string;
  type: InsightType;
  bucket: string;
  what: string;
  why: string;
  action: string;
  confidence: Confidence;
  confidenceBasis: string;
  impact: "high" | "medium" | "low";
  platform?: string;
  relatedAnomalies?: string[];
  metrics?: { label: string; before: string; after: string; direction: "up" | "down" }[];
}

// ─── Demo Data ────────────────────────────────────────────────────────────────

const EXECUTIVE_SUMMARY = {
  snapshot: "Son 30 günde toplam harcama %8 büyürken dönüşüm verimliliği genel olarak pozitif seyretti. Google ve Meta birlikte toplam conversion'ın %89'unu üretiyor.",
  takeaway: "En büyük baskı Google Brand segmentindeki CPA artışından geliyor. Meta tarafında ise creative fatigue sinyalleri güçleniyor ve acil refresh gerekiyor.",
  focus: "Önümüzdeki dönem önceliği Brand search maliyet baskısını azaltmak, high-performing Meta creative'leri ölçeklemek ve TikTok'taki düşük hacimli fırsatı değerlendirmek.",
};

const PRIORITIES = [
  {
    rank: 1,
    title: "Google Brand CPA Baskısı",
    why: "CPA %38 arttı, yüksek intent trafik segmentinde verimlilik kaybı var.",
    area: "Google Search · Brand",
    action: "RSA refresh + bid strategy gözden geçir",
    color: "#ff3b5c",
  },
  {
    rank: 2,
    title: "Meta Creative Fatigue",
    why: "Frequency 4.2, aynı kreatiflerin 3 haftadır döngüde olması CTR'ı eritiyor.",
    area: "Meta · Prospecting",
    action: "Yeni creative set test başlat, audience rotation uygula",
    color: "#f0b429",
  },
  {
    rank: 3,
    title: "TikTok Scale Fırsatı",
    why: "En yüksek ROAS TikTok'ta, ancak bütçe payı sadece %15. Mevcut performans scale'e hazır.",
    area: "TikTok · All",
    action: "TikTok bütçesini %10 artır, top creative'leri test et",
    color: "var(--accent-3)",
  },
];

const INSIGHTS: Insight[] = [
  {
    id: "1",
    title: "Google Brand CPA rakip baskısı altında",
    type: "risk",
    bucket: "Performance Drivers",
    what: "CPA son 7 günde %38 arttı, conversion hacmi ise %14 düştü. CPC aynı dönemde %22 yükseldi.",
    why: "Auction insights verisi rakip tekliflerinin yükseldiğini gösteriyor. Mevcut RSA asset'leri alaka düzeyini koruyamıyor, quality score geriledi.",
    action: "Search terms raporu incele, RSA asset'lerini yenile, target CPA'yı geçici olarak genişlet, brand query segmentation oluştur.",
    confidence: "high",
    confidenceBasis: "Spend, CPC, CPA ve conversion trend pattern'larına dayanıyor",
    impact: "high",
    platform: "google_ads",
    relatedAnomalies: ["TR | Brand Search CPA Spike"],
    metrics: [
      { label: "CPA", before: "₺145", after: "₺200", direction: "up" },
      { label: "Conversions", before: "124/gün", after: "107/gün", direction: "down" },
      { label: "CPC", before: "₺8.2", after: "₺10.0", direction: "up" },
    ],
  },
  {
    id: "2",
    title: "Meta prospecting creative yorgunluğu güçleniyor",
    type: "risk",
    bucket: "Creative Intelligence",
    what: "Frequency 4.2'ye ulaştı. CTR %22 geriledi, CPM %18 yükseldi. Aynı kreatif set 3 haftadır döngüde.",
    why: "Kullanıcılar aynı reklamları tekrar gördükçe ilgi kaybı yaşanıyor. Yüksek frequency, düşük CTR ile birleşince CPM'i yukarı çekiyor.",
    action: "En az 3 yeni creative angle test et, mevcut top performer'ı yeni hook ile yenile, frequency cap 3.0'a çek.",
    confidence: "high",
    confidenceBasis: "Frequency, CTR ve CPM korelasyonu analiz edildi",
    impact: "high",
    platform: "meta",
    relatedAnomalies: ["Meta Prospecting Creative Fatigue"],
    metrics: [
      { label: "CTR", before: "%3.2", after: "%2.5", direction: "down" },
      { label: "Frequency", before: "2.8", after: "4.2", direction: "up" },
      { label: "CPM", before: "₺42", after: "₺49.5", direction: "up" },
    ],
  },
  {
    id: "3",
    title: "TikTok en verimli kanal, scale edilmemiş",
    type: "opportunity",
    bucket: "Budget Intelligence",
    what: "TikTok bütçe payı %15 iken ROAS 4.8 ile en yüksek kanal. Google ve Meta'ya göre CPA %23 daha düşük.",
    why: "TikTok'ta mevcut audience ve creative combination verimli çalışıyor. Bütçe kısıtı nedeniyle sistem tam kapasiteye ulaşamıyor.",
    action: "TikTok bütçesini ₺44K'dan ₺58K'ya çıkar. Top 2 campaign'e eşit dağıt. 2 hafta sonra ROAS kontrolü yap.",
    confidence: "medium",
    confidenceBasis: "ROAS, CPA ve delivery data karşılaştırması",
    impact: "high",
    platform: "tiktok",
    metrics: [
      { label: "ROAS", before: "—", after: "4.8x", direction: "up" },
      { label: "CPA vs avg", before: "avg ₺178", after: "₺137", direction: "down" },
    ],
  },
  {
    id: "4",
    title: "Non-brand conversion düşüşü tracking sorunu işaret ediyor",
    type: "causal",
    bucket: "Tracking Insights",
    what: "Non-brand segmentinde click hacmi artarken conversion %31 düştü. GA4 ile %27 fark var.",
    why: "Tıklama artarken conversion düşmesi organik bir kalite değil, muhtemelen tracking veya landing page sorunu. GA4 farkı double-counting veya tag kayıplarına işaret ediyor.",
    action: "Conversion tag audit yap, GA4 vs Ads karşılaştır, landing page 404/hata kontrol et, cross-device conversion izlemeyi gözden geçir.",
    confidence: "medium",
    confidenceBasis: "Click/conversion oran analizi ve GA4 cross-check",
    impact: "high",
    platform: "google_ads",
    relatedAnomalies: ["Conversion Tracking Mismatch"],
  },
  {
    id: "5",
    title: "Hafta sonu spend verimsizliği tespit edildi",
    type: "driver",
    bucket: "Budget Intelligence",
    what: "Hafta sonu CPA hafta içine göre %34 daha yüksek. Ancak budget günler arasında eşit dağılıyor.",
    why: "B2B ağırlıklı müşteri profili için hafta sonu kullanıcı intent'i daha düşük. Aynı bütçe daha az verimli dönüşüyor.",
    action: "Hafta sonu için bid modifier -25% uygula, budget'ı Salı-Perşembe'ye kaydır.",
    confidence: "high",
    confidenceBasis: "90 günlük günlük performans segmentasyonu",
    impact: "medium",
  },
  {
    id: "6",
    title: "PMax asset kalite skoru düşüyor",
    type: "action",
    bucket: "Performance Drivers",
    what: "PMax impression share %41 düştü. Lost IS Rank ağırlıklı. Asset group quality score geriledi.",
    why: "Asset çeşitliliği düşük, görseller 6 haftadır değişmedi. Sistem yeni asset kombinasyonları test edemediği için delivery kısıtlanıyor.",
    action: "Her asset group'a minimum 5 görsel, 5 başlık ve 5 açıklama ekle. Video asset varsa ekle, yoksa oluştur.",
    confidence: "high",
    confidenceBasis: "Asset quality score ve impression share trend analizi",
    impact: "medium",
    platform: "google_ads",
    relatedAnomalies: ["PMax Impression Share Collapse"],
  },
];

const PLATFORM_COMMENTARY = [
  {
    platform: "Google Ads",
    color: "#4285F4",
    icon: BarChart2,
    summary: "Brand tarafındaki maliyet baskısı devam ediyor. Non-brand performansı stabil ancak tracking mismatch net çözüm gerektiriyor. PMax'te asset diversity acil aksiyon bekliyor.",
    trend: "mixed",
  },
  {
    platform: "Meta Ads",
    color: "#7c6dfa",
    icon: Users,
    summary: "Prospecting tarafında creative fatigue kritik seviyeye yaklaşıyor. Retargeting hâlâ sağlıklı ve verimli çalışıyor. Yeni creative refresh ile performans 2 hafta içinde geri kazanılabilir.",
    trend: "declining",
  },
  {
    platform: "TikTok",
    color: "#ff0050",
    icon: Zap,
    summary: "En yüksek ROAS ve en düşük CPA kanalı. Bütçe yetersizliği nedeniyle tam potansiyel kullanılmıyor. Scale için en hazır kanal — risk düşük, upside yüksek.",
    trend: "positive",
  },
];

const QUICK_PROMPTS = [
  "CPA neden arttı?",
  "Hangi kanal büyümeyi sürüklüyor?",
  "Bu hafta ne yapmalıyım?",
  "Bütçe nerede boşa gidiyor?",
  "Hangi kampanyalar müdahale bekliyor?",
  "Önceki dönemle ne değişti?",
];

// ─── Sub Components ───────────────────────────────────────────────────────────

const CONFIDENCE_CONFIG = {
  high: { label: "High Confidence", color: "var(--accent-3)", bg: "#6dfab818" },
  medium: { label: "Medium Confidence", color: "#f0b429", bg: "#f0b42918" },
  exploratory: { label: "Exploratory", color: "var(--accent)", bg: "var(--accent-glow)" },
};

const TYPE_CONFIG = {
  driver: { label: "Driver", color: "#4285F4", icon: TrendingUp },
  risk: { label: "Risk", color: "#ff3b5c", icon: AlertTriangle },
  opportunity: { label: "Opportunity", color: "var(--accent-3)", icon: Lightbulb },
  action: { label: "Action", color: "var(--accent)", icon: Zap },
  executive: { label: "Executive", color: "#f0b429", icon: Brain },
  causal: { label: "Causal", color: "#ff6b35", icon: Layers },
};

function InsightCard({ insight }: { insight: Insight }) {
  const [expanded, setExpanded] = useState(false);
  const conf = CONFIDENCE_CONFIG[insight.confidence];
  const type = TYPE_CONFIG[insight.type];

  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 12, overflow: "hidden",
      transition: "border-color 0.2s",
    }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--border-hover)")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
    >
      {/* Card Header */}
      <div onClick={() => setExpanded(!expanded)}
        style={{ padding: "20px 24px", cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div style={{ flex: 1, paddingRight: 16 }}>
            {/* Badges */}
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              <span style={{
                fontSize: 9, fontFamily: "Space Mono", fontWeight: 700,
                padding: "3px 8px", borderRadius: 4,
                background: type.color + "22", color: type.color,
                border: `1px solid ${type.color}44`,
                display: "flex", alignItems: "center", gap: 4,
              }}>
                <type.icon size={9} />{type.label.toUpperCase()}
              </span>
              <span style={{
                fontSize: 9, fontFamily: "Space Mono",
                padding: "3px 8px", borderRadius: 4,
                background: conf.bg, color: conf.color,
                border: `1px solid ${conf.color}44`,
              }}>{conf.label.toUpperCase()}</span>
              {insight.impact === "high" && (
                <span style={{
                  fontSize: 9, fontFamily: "Space Mono",
                  padding: "3px 8px", borderRadius: 4,
                  background: "var(--accent-2)22", color: "var(--accent-2)",
                  border: "1px solid var(--accent-2)44",
                }}>HIGH IMPACT</span>
              )}
            </div>

            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{insight.title}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>{insight.what}</div>
          </div>
          <ChevronRight size={16} color="var(--text-dim)"
            style={{ transform: expanded ? "rotate(90deg)" : "none", transition: "transform 0.2s", flexShrink: 0, marginTop: 4 }} />
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ borderTop: "1px solid var(--border)", padding: "20px 24px", background: "var(--surface-2)" }}>
          {/* Metrics comparison */}
          {insight.metrics && (
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              {insight.metrics.map((m) => (
                <div key={m.label} style={{
                  flex: 1, background: "var(--surface)", border: "1px solid var(--border)",
                  borderRadius: 8, padding: "10px 14px",
                }}>
                  <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "Space Mono", marginBottom: 6 }}>{m.label.toUpperCase()}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{m.before}</span>
                    <ArrowRight size={10} color="var(--text-dim)" />
                    <span style={{
                      fontSize: 14, fontWeight: 700,
                      color: m.direction === "up" ? "var(--accent-2)" : "var(--accent-3)",
                    }}>{m.after}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Why */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--text-muted)", marginBottom: 6 }}>NEDEN ÖNEMLİ</div>
            <div style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text)" }}>{insight.why}</div>
          </div>

          {/* Action */}
          <div style={{
            background: "linear-gradient(135deg, var(--accent-glow), transparent)",
            border: "1px solid var(--accent)33",
            borderRadius: 8, padding: "14px 16px", marginBottom: 14,
          }}>
            <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--accent)", marginBottom: 6 }}>ÖNERİLEN AKSİYON</div>
            <div style={{ fontSize: 13, lineHeight: 1.7 }}>{insight.action}</div>
          </div>

          {/* Confidence basis */}
          <div style={{ fontSize: 11, color: "var(--text-dim)", fontStyle: "italic" }}>
            📊 {insight.confidenceBasis}
          </div>

          {/* Related anomalies */}
          {insight.relatedAnomalies && insight.relatedAnomalies.length > 0 && (
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "Space Mono" }}>İLGİLİ ANOMALİLER:</span>
              {insight.relatedAnomalies.map(a => (
                <span key={a} style={{
                  fontSize: 10, padding: "3px 8px", borderRadius: 4,
                  background: "#ff3b5c18", color: "#ff3b5c",
                  border: "1px solid #ff3b5c33", fontFamily: "Space Mono",
                }}>{a}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const buckets = ["all", "Performance Drivers", "Creative Intelligence", "Budget Intelligence", "Tracking Insights"];
  const filtered = activeTab === "all" ? INSIGHTS : INSIGHTS.filter(i => i.bucket === activeTab);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: "32px 40px" }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.1em", marginBottom: 6 }}>
            ANALYST COPILOT
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Sparkles size={24} color="var(--accent)" />
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>AI Insights</h1>
          </div>
        </div>

        {/* Executive Summary Hero */}
        <div style={{
          background: "linear-gradient(135deg, #7c6dfa18 0%, #6dfab808 50%, transparent 100%)",
          border: "1px solid var(--accent)33",
          borderRadius: 16, padding: "32px",
          marginBottom: 32, position: "relative", overflow: "hidden",
        }}>
          {/* Background glow */}
          <div style={{
            position: "absolute", top: -40, right: -40,
            width: 200, height: 200,
            background: "var(--accent)", opacity: 0.04,
            borderRadius: "50%", filter: "blur(40px)",
          }} />

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            <Brain size={14} color="var(--accent)" />
            <span style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--accent)", letterSpacing: "0.1em" }}>
              EXECUTIVE SUMMARY · SON 30 GÜN
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
            {[
              { label: "Snapshot", text: EXECUTIVE_SUMMARY.snapshot, icon: BarChart2, color: "var(--text-muted)" },
              { label: "Ana Çıkarım", text: EXECUTIVE_SUMMARY.takeaway, icon: AlertTriangle, color: "#f0b429" },
              { label: "Odak Noktası", text: EXECUTIVE_SUMMARY.focus, icon: Target, color: "var(--accent-3)" },
            ].map(({ label, text, icon: Icon, color }) => (
              <div key={label}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <Icon size={12} color={color} />
                  <span style={{ fontSize: 10, fontFamily: "Space Mono", color, letterSpacing: "0.06em" }}>{label.toUpperCase()}</span>
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.8, color: "var(--text)" }}>{text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 3 Priorities */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, fontFamily: "Space Mono", color: "var(--text-muted)", letterSpacing: "0.1em", marginBottom: 16 }}>
            BUGÜN ODAKLANILMASI GEREKEN 3 KONU
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {PRIORITIES.map((p) => (
              <div key={p.rank} style={{
                background: "var(--surface)", border: `1px solid ${p.color}33`,
                borderRadius: 12, padding: "20px",
                position: "relative", overflow: "hidden",
              }}>
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 2,
                  background: p.color,
                }} />
                <div style={{
                  fontSize: 32, fontWeight: 800, color: p.color,
                  opacity: 0.15, position: "absolute", right: 16, top: 8,
                  fontFamily: "Space Mono",
                }}>#{p.rank}</div>

                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>{p.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 12 }}>{p.why}</div>
                <div style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "Space Mono", marginBottom: 12 }}>{p.area}</div>
                <div style={{
                  fontSize: 12, color: p.color,
                  background: p.color + "18", border: `1px solid ${p.color}33`,
                  borderRadius: 6, padding: "8px 12px", lineHeight: 1.5,
                }}>
                  → {p.action}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Commentary */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, fontFamily: "Space Mono", color: "var(--text-muted)", letterSpacing: "0.1em", marginBottom: 16 }}>
            PLATFORM YORUMU
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {PLATFORM_COMMENTARY.map((p) => (
              <div key={p.platform} style={{
                background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: 12, padding: "20px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <span style={{
                    fontSize: 10, fontFamily: "Space Mono", fontWeight: 700,
                    padding: "4px 10px", borderRadius: 5,
                    background: p.color + "22", color: p.color,
                    border: `1px solid ${p.color}44`,
                  }}>{p.platform.toUpperCase()}</span>
                  <span style={{
                    fontSize: 9, fontFamily: "Space Mono",
                    padding: "3px 8px", borderRadius: 4,
                    background: p.trend === "positive" ? "#6dfab818" : p.trend === "declining" ? "#ff3b5c18" : "var(--surface-2)",
                    color: p.trend === "positive" ? "var(--accent-3)" : p.trend === "declining" ? "#ff3b5c" : "#f0b429",
                    border: `1px solid ${p.trend === "positive" ? "#6dfab833" : p.trend === "declining" ? "#ff3b5c33" : "#f0b42933"}`,
                  }}>{p.trend === "positive" ? "↑ POSITIVE" : p.trend === "declining" ? "↓ DECLINING" : "~ MIXED"}</span>
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text-muted)" }}>{p.summary}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ask AI */}
        <div style={{
          background: "var(--surface)", border: "1px solid var(--border)",
          borderRadius: 12, padding: "20px 24px", marginBottom: 32,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <Sparkles size={13} color="var(--accent)" />
            <span style={{ fontSize: 11, fontFamily: "Space Mono", color: "var(--accent)", letterSpacing: "0.08em" }}>
              QUICK INSIGHTS
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {QUICK_PROMPTS.map((prompt) => (
              <button key={prompt} onClick={() => setActivePrompt(activePrompt === prompt ? null : prompt)}
                style={{
                  padding: "8px 14px", borderRadius: 8, fontSize: 12,
                  cursor: "pointer", transition: "all 0.15s",
                  background: activePrompt === prompt ? "var(--accent)" : "var(--surface-2)",
                  color: activePrompt === prompt ? "white" : "var(--text-muted)",
                  border: `1px solid ${activePrompt === prompt ? "var(--accent)" : "var(--border)"}`,
                }}>
                {prompt}
              </button>
            ))}
          </div>
          {activePrompt && (
            <div style={{
              marginTop: 16, padding: "16px", borderRadius: 8,
              background: "var(--accent-glow)", border: "1px solid var(--accent)33",
              fontSize: 13, lineHeight: 1.8, color: "var(--text)",
              animation: "fadeIn 0.3s ease",
            }}>
              <div style={{ fontSize: 10, fontFamily: "Space Mono", color: "var(--accent)", marginBottom: 8 }}>AI YANITI</div>
              {activePrompt === "CPA neden arttı?" && "Google Brand segmentinde CPA artışı iki ana faktörden kaynaklanıyor: rakip tekliflerinin yükselmesi auction baskısını artırırken, RSA asset kalite skorlarının gerilemesi reklam alaka düzeyini düşürüyor. Bu ikili etki CPC'yi %22 artırırken conversion oranını %14 düşürdü."}
              {activePrompt === "Hangi kanal büyümeyi sürüklüyor?" && "TikTok en yüksek ROAS ile (4.8x) verimlilik şampiyonu, ancak bütçe payı sadece %15. Toplam conversion hacminin %89'u Google+Meta kombinasyonundan geliyor. Meta retargeting en stabil performer konumunda."}
              {activePrompt === "Bu hafta ne yapmalıyım?" && "1) Google Brand RSA asset'lerini yenile 2) Meta'ya minimum 3 yeni creative set yükle ve frequency cap'i 3'e çek 3) TikTok bütçesini %10 artır 4) Non-brand conversion tracking audit yap. Bu 4 aksiyon en yüksek etkiyi yaratır."}
              {activePrompt === "Bütçe nerede boşa gidiyor?" && "Hafta sonu harcamaları CPA'yı %34 artırıyor ancak bütçe eşit dağılıyor — bu düzeltilebilir bir verimsizlik. Meta'daki creative fatigue nedeniyle CPM %18 arttı, aynı sonuç daha az bütçeyle alınabilirdi. PMax'te düşük asset kalitesi impression share kaybettiriyor."}
              {activePrompt === "Hangi kampanyalar müdahale bekliyor?" && "Acil: TR Brand Search (CPA kritik), Meta Prospecting (creative fatigue). Önemli: Google Non-Brand (tracking sorunu), PMax E-commerce (asset kalite). İzle: TikTok pacing (bütçe boşa gidecek)."}
              {activePrompt === "Önceki dönemle ne değişti?" && "Önceki 30 güne göre: Google Brand CPA +38%, Meta CTR -22%, TikTok ROAS +12%. En önemli değişiklik Meta'da frequency'nin 2.8'den 4.2'ye çıkması ve Google'da rakip baskısının yoğunlaşması. TikTok'ta ise istikrarlı büyüme devam ediyor."}
            </div>
          )}
        </div>

        {/* Insight Feed */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontFamily: "Space Mono", color: "var(--text-muted)", letterSpacing: "0.1em" }}>
              DETAYLI INSIGHTS ({filtered.length})
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {buckets.map(b => (
                <button key={b} onClick={() => setActiveTab(b)} style={{
                  padding: "4px 10px", borderRadius: 6, fontSize: 10,
                  fontFamily: "Space Mono", cursor: "pointer",
                  background: activeTab === b ? "var(--accent)" : "var(--surface)",
                  color: activeTab === b ? "white" : "var(--text-muted)",
                  border: `1px solid ${activeTab === b ? "var(--accent)" : "var(--border)"}`,
                }}>{b === "all" ? "ALL" : b.toUpperCase().split(" ")[0]}</button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map(i => <InsightCard key={i.id} insight={i} />)}
          </div>
        </div>

        <style>{`
          @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>
      </main>
    </div>
  );
}
