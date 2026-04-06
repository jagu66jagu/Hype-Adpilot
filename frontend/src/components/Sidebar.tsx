"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, TrendingUp, AlertTriangle,
  Sparkles, Settings, Zap
} from "lucide-react";
import clsx from "clsx";

const nav = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/clients", icon: Users, label: "Müşteriler" },
  { href: "/analytics", icon: TrendingUp, label: "Analitik" },
  { href: "/anomalies", icon: AlertTriangle, label: "Anomaliler" },
  { href: "/insights", icon: Sparkles, label: "AI Insights" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside style={{
      width: 220,
      minHeight: "100vh",
      background: "var(--surface)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      position: "fixed",
      left: 0, top: 0, bottom: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: "28px 24px 24px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32,
            background: "var(--accent)",
            borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Zap size={16} color="white" fill="white" />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.05em", color: "var(--text)" }}>
              HYPE
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "Space Mono", letterSpacing: "0.1em" }}>
              ADPILOT
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {nav.map(({ href, icon: Icon, label }) => {
          const active = path === href || (href !== "/" && path.startsWith(href));
          return (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px",
                borderRadius: 8,
                marginBottom: 2,
                background: active ? "var(--accent-glow)" : "transparent",
                color: active ? "var(--accent)" : "var(--text-muted)",
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                transition: "all 0.15s ease",
                cursor: "pointer",
              }}
                className={!active ? "sidebar-item" : ""}
              >
                <Icon size={16} />
                {label}
                {active && (
                  <div style={{
                    width: 4, height: 4, borderRadius: "50%",
                    background: "var(--accent)",
                    marginLeft: "auto",
                  }} />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ padding: "16px 12px", borderTop: "1px solid var(--border)" }}>
        <Link href="/settings" style={{ textDecoration: "none" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 12px", borderRadius: 8,
            color: "var(--text-muted)", fontSize: 14,
          }}>
            <Settings size={16} />
            Ayarlar
          </div>
        </Link>
      </div>

      <style>{`
        .sidebar-item:hover {
          background: var(--border) !important;
          color: var(--text) !important;
        }
      `}</style>
    </aside>
  );
}
