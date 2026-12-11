import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "オントロジー体験デモ｜広域警戒監視任務 MSN-01",
  description:
    "広域警戒監視任務（MSN-01 / AST-01 / PRT-01 / 補給拠点・輸送手配）を題材に、オントロジー（オブジェクト×関連×実行統制ハーネス）がAIエージェントの業務完遂をどう変えるか体験できるデモ",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark h-full antialiased">
      <body className="min-h-full bg-[#060b14] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
