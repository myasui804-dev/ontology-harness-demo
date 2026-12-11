"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Compass,
  Crosshair,
  Database,
  FileSpreadsheet,
  FileText,
  Moon,
  Plane,
  ShieldAlert,
  ShieldCheck,
  Sun,
} from "lucide-react";

export type SlideTheme = "dark" | "light";

interface PremiseSlideViewProps {
  theme: SlideTheme;
  onToggleTheme: () => void;
  onOpenSources: (tabId?: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
  inModal?: boolean;
}

export function PremiseSlideView({
  theme,
  onToggleTheme,
  onOpenSources,
  onPrev,
  onNext,
  inModal = false,
}: PremiseSlideViewProps) {
  const isLight = theme === "light";

  const surfaceClass = isLight
    ? "border-slate-200 bg-white text-slate-900"
    : "border-slate-700 bg-[#0b1322] text-slate-100";

  const subCardClass = isLight
    ? "border-slate-200 bg-slate-50 text-slate-800"
    : "border-slate-700 bg-slate-900/70 text-slate-100";

  const mutedText = isLight ? "text-slate-600" : "text-slate-300";

  return (
    <section className="animate-reveal space-y-6">
      <div className={`rounded-2xl border p-5 sm:p-7 shadow-xl space-y-6 ${surfaceClass}`}>
        {/* スライドヘッダー */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs sm:text-sm font-extrabold ${
                isLight
                  ? "border-cyan-300 bg-cyan-50 text-cyan-800"
                  : "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              前提スライド：広域警戒監視任務 MSN-01
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">
              南西諸島・前方展開無人機 AST-01 の緊急部品手配ストーリー
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
              このデモ全体で扱う「現場の状況」「守るべき制約」「別々のシステムに散らばったデータ」を1枚で整理します。
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
              isLight
                ? "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
                : "border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {isLight ? "ダーク表示" : "ライト表示"}
          </button>
        </div>

        {/* 1. 舞台・登場オブジェクト・任務 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className={`rounded-xl border p-4 space-y-2 ${subCardClass}`}>
            <div className="flex items-center gap-2 text-sm font-extrabold text-cyan-500">
              <Plane className="h-4 w-4" />
              舞台と登場オブジェクト
            </div>
            <ul className={`space-y-1.5 text-sm leading-relaxed ${mutedText}`}>
              <li>
                <strong className={isLight ? "text-slate-900" : "text-white"}>任務 (MSN-01)</strong>：南西諸島周辺海域の広域警戒監視（<strong>72時間後</strong>に開始）。
              </li>
              <li>
                <strong className={isLight ? "text-slate-900" : "text-white"}>機体 (AST-01)</strong>：遠隔前方拠点 <code className="font-mono">DEP-RMT</code> に配備中の長時間滞空型無人機。
              </li>
              <li>
                <strong className={isLight ? "text-slate-900" : "text-white"}>部品 (PRT-01)</strong>：推進モジュール（火工品・危険物等級 <strong>Class-1.4S</strong>）。
              </li>
            </ul>
          </div>

          <div className={`rounded-xl border p-4 space-y-2 ${subCardClass}`}>
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-500">
              <Crosshair className="h-4 w-4" />
              ミッション（任務要件）
            </div>
            <ul className={`space-y-1.5 text-sm leading-relaxed ${mutedText}`}>
              <li>
                AST-01 の点検で推進モジュール（PRT-01）の摩耗が発覚し、<strong>2個同時交換</strong>が必要。
              </li>
              <li>
                前方拠点 <code className="font-mono">DEP-RMT</code> の在庫は <strong>1個のみ</strong>（定期補充は96時間後で間に合わない）。
              </li>
              <li>
                本土拠点 <code className="font-mono">DEP-MAIN</code>（在庫5個）から <strong>不足1個を72h以内に緊急空輸</strong> し、稼働率85%以上を確保する。
              </li>
            </ul>
          </div>

          <div
            className={`rounded-xl border p-4 space-y-2 ${
              isLight
                ? "border-rose-300 bg-rose-50 text-rose-950"
                : "border-rose-500/50 bg-rose-950/20 text-rose-100"
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-rose-400">
              <ShieldAlert className="h-4 w-4" />
              見落としやすい3つの罠
            </div>
            <ul className="space-y-1.5 text-sm leading-relaxed">
              <li>
                <strong>罠①（台帳上の最速便）</strong>：民間混載便 <code className="font-mono">TRN-01</code> は台帳上 <strong>28h</strong> で最速に見える。
              </li>
              <li>
                <strong>罠②（危険物換装 +28h）</strong>：Class-1.4S を民間混載に積むため専用防爆コンテナ換装・検査で <strong>+28h</strong>。
              </li>
              <li>
                <strong>罠③（夜間制限 +18h）</strong>：前方拠点は夜間着陸不可のため、非対応の民間便は翌朝待機で <strong>+18h</strong>。
              </li>
            </ul>
          </div>
        </div>

        {/* 2. 分散した3つのデータソース */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Database className="h-5 w-5 text-indigo-400" />
              判断材料が3つの別システムに分断されている
            </h3>
            <button
              type="button"
              onClick={() => onOpenSources("ledger_csv")}
              className="text-xs sm:text-sm font-bold text-cyan-400 hover:underline cursor-pointer"
            >
              原票データの中身を詳しく見る →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <button
              type="button"
              onClick={() => onOpenSources("ledger_csv")}
              className={`text-left rounded-xl border p-4 transition-colors hover:border-cyan-400 cursor-pointer ${subCardClass}`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-400">
                <FileSpreadsheet className="h-4 w-4" />
                ① 装備管理台帳（CSV）
              </div>
              <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                MSN-01（72h）、各拠点在庫、輸送便の基本ETA（TRN-01: 28h / TRN-02: 48h）を管理。
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenSources("daily_report")}
              className={`text-left rounded-xl border p-4 transition-colors hover:border-cyan-400 cursor-pointer ${subCardClass}`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-sky-400">
                <FileText className="h-4 w-4" />
                ② 現場整備員 日報
              </div>
              <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                PRT-01の2個交換要件と、DEP-RMT滑走路の夜間発着制限（民間便は翌朝待機 +18h）を記録。
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenSources("safety_rules")}
              className={`text-left rounded-xl border p-4 transition-colors hover:border-cyan-400 cursor-pointer ${subCardClass}`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                ③ 安全輸送規定・運用規則
              </div>
              <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                火工品 Class-1.4S を民間混載便（TRN-01）に積む際の防爆換装・保安検査（+28h）を規定。
              </p>
            </button>
          </div>
        </div>

        {/* 3. 比較の注目ポイント */}
        <div
          className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
            isLight
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : "border-amber-500/40 bg-amber-950/20 text-amber-100"
          }`}
        >
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>デモの注目ポイント：</strong>
            「台帳CSVだけ（裸）」や「3文書を長文のままプロンプト投入（RAG/文書注入）」では、
            <strong>28h + 28h + 18h = 74h</strong> の横断計算を落として TRN-01 を選びがちです。
            次の Act 1 で「関連リンクの結合」を触り、Act 2 で 3条件の違いを実測します。
          </div>
        </div>

        {!inModal && (onPrev || onNext) && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/60">
            {onPrev ? (
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Act 0 へ戻る
              </button>
            ) : (
              <div />
            )}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm sm:text-base font-extrabold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                次へ：Act 1 構造ラボ（グラフ操作）
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
