import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ontology + Harness 意思決定デモ | 広域警戒監視任務 MSN-01",
  description:
    "オントロジー＋決定論ハーネス＋AIの協調により、連鎖リスク検知・What-ifシミュレーション・根拠検証・人間承認付きAction実行を実証するインタラクティブ業務デモ。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className="h-full dark antialiased"
    >
      <head>
        <meta name="color-scheme" content="dark" />
      </head>
      <body className="min-h-full flex flex-col bg-[#060b14] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
