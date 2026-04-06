import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hype · Adpilot",
  description: "Unified Performance Marketing Intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="noise">
      <body>{children}</body>
    </html>
  );
}
