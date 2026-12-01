"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  ChevronDown,
  Clock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sliders,
  XCircle,
} from "lucide-react";
import { OntologyGraph } from "@/components/OntologyGraph";
import { buildHarnessPrompt, buildRawLlmPrompt } from "@/lib/ontology";
import { useDemoStore } from "@/store/useDemoStore";

export function Phase2ComparisonView() {
  const mission = useDemoStore((s) => s.mission);
  const asset = useDemoStore((s) => s.asset);
  const part = useDemoStore((s) => s.part);
  const depots = useDemoStore((s) => s.depots);
  const transports = useDemoStore((s) => s.transports);
  const evaluation = useDemoStore((s) => s.evaluation);
  const aiMode = useDemoStore((s) => s.aiMode);
  const aiBundle = useDemoStore((s) => s.aiBundle);
  const aiLoading = useDemoStore((s) => s.aiLoading);

  const setDepRmtReplenishment = useDemoStore((s) => s.setDepRmtReplenishment);
  const setMissionDeadline = useDemoStore((s) => s.setMissionDeadline);
  const refreshAiComparison = useDemoStore((s) => s.refreshAiComparison);
  const setPhase = useDemoStore((s) => s.setPhase);
  const [copiedSide, setCopiedSide] = useState<"raw" | "harness" | null>(null);

  const handleCopyPrompt = async (side: "raw" | "harness", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedSide(side);
    setTimeout(() => {
      setCopiedSide((prev) => (prev === side ? null : prev));
    }, 2000);
  };

  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const replHours = depRmt.nextReplenishmentHours ?? 96;

  const formatCleanResponse = (text: string) =>
    text
      .replace(/^#{1,4}\s*/gm, "")
      .replace(/\*\*/g, "")
      .replace(/^---$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const rawPrompt = buildRawLlmPrompt(mission.deadlineHours, replHours);
  const harnessPrompt = buildHarnessPrompt(
    { mission, asset, part, depots, transports },
    evaluation
  );

  return (
    <section aria-labelledby="phase2-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="phase2-heading" className="text-base font-bold text-slate-100">
            Phase 2: 決定論的 What-if シミュレーション &amp; 「素のLLM vs ハーネス経由LLM」並列比較
          </h2>
          <p className="text-xs text-slate-400">
            パラメータを動かすと決定論ハーネスが即座にグラフと適合判定を再計算します。同じ条件変化で「素のLLM」と「ハーネス経由LLM」の振る舞いの違いを比較してください。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPhase(3)}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-500/30 sm:text-sm"
        >
          <span>Phase 3: 根拠検証 &amp; 承認実行へ</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* What-if Control Panel */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1322] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-100">
              What-if 操作パネル（リアルタイム決定論再計算）
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
              evaluation.hasCascadeRisk
                ? "border-rose-500/50 bg-rose-500/15 text-rose-200"
                : "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {evaluation.hasCascadeRisk ? (
              <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {evaluation.hasCascadeRisk
              ? `連鎖リスク検知（不足 ${evaluation.shortageQty}個 / 予測稼働率 ${evaluation.projectedAvailability}%）`
              : `正常（在庫充足 / 稼働率 ${evaluation.projectedAvailability}% 維持）`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Control 1: DEP-RMT Replenishment Hours */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="replenishment-slider"
                className="text-xs font-bold text-slate-200"
              >
                ① 遠隔拠点 (DEP-RMT) の定期補充予定時間
              </label>
              <span className="font-mono text-sm font-bold text-cyan-300">
                {replHours}時間後
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDepRmtReplenishment(96)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  replHours === 96
                    ? "border-rose-400/70 bg-rose-500/20 text-rose-100"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                96時間後（初期・遅延）
              </button>
              <button
                type="button"
                onClick={() => setDepRmtReplenishment(48)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  replHours === 48
                    ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-100"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                48時間後（期限内に前倒し）
              </button>
            </div>
            <input
              id="replenishment-slider"
              type="range"
              min={24}
              max={120}
              step={12}
              value={replHours}
              onChange={(e) => setDepRmtReplenishment(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              48時間後に前倒しすると即座にハーネスが正常（緑）へ切り替わり、96時間後に戻すと赤に戻ります。
            </p>
          </div>

          {/* Control 2: MSN-01 Deadline Hours */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="deadline-slider"
                className="text-xs font-bold text-slate-200"
              >
                ② 任務 (MSN-01) の開始期限
              </label>
              <span className="font-mono text-sm font-bold text-amber-300">
                {mission.deadlineHours}時間後
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMissionDeadline(72)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  mission.deadlineHours === 72
                    ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                72時間後（標準期限）
              </button>
              <button
                type="button"
                onClick={() => setMissionDeadline(36)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  mission.deadlineHours === 36
                    ? "border-amber-400/70 bg-amber-500/20 text-amber-100"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                36時間後（緊急前倒し）
              </button>
            </div>
            <input
              id="deadline-slider"
              type="range"
              min={24}
              max={96}
              step={12}
              value={mission.deadlineHours}
              onChange={(e) => setMissionDeadline(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              36時間後に短縮すると、TRN-02（所要48h）は期限超過となりハーネスが「条件不適合」へ自動切替します。
            </p>
          </div>
        </div>
      </div>

      {/* Live Ontology Map reacting to What-if */}
      <OntologyGraph compact />

      {/* Gemini Mode Notice / Refresh */}
      {aiMode === "gemini" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {aiLoading
                ? "Gemini API (/api/analyze) へ並列推論リクエストを送信中..."
                : aiBundle.notice
                  ? aiBundle.notice
                  : "Gemini API 実稼働モードで応答を取得済みです。"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void refreshAiComparison()}
            disabled={aiLoading}
            className="inline-flex items-center gap-1 rounded border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-500/30 disabled:opacity-50"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            再推論
          </button>
        </div>
      )}

      {/* Side-by-Side Comparison View */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* LEFT: Raw LLM */}
        <article className="flex flex-col rounded-xl border border-rose-500/40 bg-[#0b1322] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-rose-400" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold text-rose-200">
                  左：素のLLM直接利用（オントロジー／ハーネスなし）
                </h3>
                <p className="text-[11px] text-slate-400">
                  生CSVと日報テキストをそのままプロンプトへ投入
                </p>
              </div>
            </div>
            <span className="rounded border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-200">
              制約見落としリスク高
            </span>
          </div>

          <div className="flex-1 rounded-lg border border-rose-900/60 bg-[#070b14] p-3.5 text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
            {aiLoading ? "推論中..." : formatCleanResponse(aiBundle.rawResponse)}
          </div>

          <div className="mt-3 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-[11px] text-rose-200">
            {(() => {
            const rawText = formatCleanResponse(aiBundle.rawResponse || "");
            const misses74hRule = !/74\s*(h|時間)/.test(rawText);
            const mentionsTrn01AsFastest =
              /TRN-01/.test(rawText) &&
              (/46\s*(h|時間)/.test(rawText) || /推奨[^\n]*TRN-01|TRN-01[^\n]*推奨/.test(rawText));
            const isDivergent =
              aiBundle.source === "mock" ||
              (evaluation.hasCascadeRisk && (misses74hRule || mentionsTrn01AsFastest));

            return isDivergent ? (
              <>
                <strong>素のLLMには、どのようなリスクがあるのか？：</strong>
                このケースでは左右で結論が食い違いました。素のLLMは手元のCSVと日報の数値だけを読んで「<code>TRN-01</code>（28h＋夜間待機18h＝<strong>46h</strong>）が最速で間に合う」と誤推奨してしまいます。別システムにある<strong>安全輸送規定（火工品＋民間混載便＝専用コンテナ換装・保安検査 +28h）</strong>と自動連携して合算する仕組みがないため、実際には<strong>74h</strong>かかって任務（{mission.deadlineHours}h期限）に間に合わない危険な便を推奨するリスクがあります。
              </>
            ) : (
              <>
                <strong>素のLLMには、どのようなリスクがあるのか？：</strong>
                今回の試行では左右の推奨案が一致していますが、素のLLMは確率的推論のみに依存しているため、条件や言い回しが変わると別規定の制約（安全輸送規定の換装<code>+28h</code>や夜間制限<code>+18h</code>）を取り落として誤った便を推奨するリスク（回答のブレ）が常に残ります。決定論ハーネスを通すことで、毎回同じ基準で検証された再現性と根拠を保証します。
              </>
            );
          })()}
          </div>

          <details className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-xs">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold text-slate-300">
              <span>裏側の入力プロンプトの中身を表示（生CSV＋日報）</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void handleCopyPrompt("raw", rawPrompt);
                  }}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-bold transition-colors ${
                    copiedSide === "raw"
                      ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                      : "border-slate-600 bg-slate-800 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
                  }`}
                >
                  {copiedSide === "raw" ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>コピー完了！</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>プロンプトをコピー</span>
                    </>
                  )}
                </button>
                <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </div>
            </summary>
            <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded bg-[#05080f] p-2.5 font-mono text-[10.5px] text-slate-400">
              {rawPrompt}
            </pre>
          </details>
        </article>

        {/* RIGHT: Ontology + Harness + AI */}
        <article className="flex flex-col rounded-xl border border-emerald-500/40 bg-[#0b1322] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold text-emerald-200">
                  右：オントロジー＋ハーネス経由LLM（確定ファクト駆動）
                </h3>
                <p className="text-[11px] text-slate-400">
                  ハーネスが決定論的ルール判定を完了した後にAIへ供給
                </p>
              </div>
            </div>
            <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
              決定論ガード済
            </span>
          </div>

          {/* Deterministic Candidate Cards */}
          <div className="mb-3 space-y-2">
            {evaluation.candidates.map((cand) => (
              <div
                key={cand.id}
                className={`rounded-lg border p-2.5 text-xs ${
                  cand.isValid
                    ? "border-emerald-500/50 bg-emerald-950/35"
                    : "border-slate-700/80 bg-slate-900/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-100">{cand.label}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold border ${
                      cand.isValid
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                        : cand.statusLabel === "条件不適合（期限超過）"
                          ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                          : "border-rose-400/50 bg-rose-500/20 text-rose-200"
                    }`}
                  >
                    {cand.isValid ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                    )}
                    {cand.statusLabel}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-300">
                  {cand.reasons.map((r, idx) => (
                    <li key={idx}>• {r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex-1 rounded-lg border border-emerald-900/60 bg-[#070b14] p-3.5 text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
            {aiLoading ? "推論中..." : formatCleanResponse(aiBundle.harnessResponse)}
          </div>

          <details className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-xs">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold text-slate-300">
              <span>裏側の入力プロンプトの中身を表示（検証済み確定ファクトJSON）</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void handleCopyPrompt("harness", harnessPrompt);
                  }}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-bold transition-colors ${
                    copiedSide === "harness"
                      ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                      : "border-slate-600 bg-slate-800 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
                  }`}
                >
                  {copiedSide === "harness" ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>コピー完了！</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>プロンプトをコピー</span>
                    </>
                  )}
                </button>
                <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </div>
            </summary>
            <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded bg-[#05080f] p-2.5 font-mono text-[10.5px] text-cyan-200/80">
              {harnessPrompt}
            </pre>
          </details>
        </article>
      </div>
    </section>
  );
}
