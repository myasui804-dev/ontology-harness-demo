"use client";

import React, { useState } from "react";
import {
  Activity,
  Bot,
  Database,
  GitBranch,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PhaseId } from "@/lib/ontology";
import { useDemoStore } from "@/store/useDemoStore";
import { MiniArchitectureFlow } from "@/components/MiniArchitectureFlow";
import { SystemArchitectureModal } from "@/components/SystemArchitectureModal";

const PHASES: Array<{
  id: PhaseId;
  shortLabel: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 0,
    shortLabel: "Phase 0",
    label: "Phase 0: データ注入",
    icon: Database,
  },
  {
    id: 1,
    shortLabel: "Phase 1",
    label: "Phase 1: 連鎖リスク検知",
    icon: Activity,
  },
  {
    id: 2,
    shortLabel: "Phase 2",
    label: "Phase 2: What-if & AI比較",
    icon: GitBranch,
  },
  {
    id: 3,
    shortLabel: "Phase 3",
    label: "Phase 3: 根拠検証 & 承認実行",
    icon: ShieldCheck,
  },
];

export function HeaderBar() {
  const phase = useDemoStore((s) => s.phase);
  const aiMode = useDemoStore((s) => s.aiMode);
  const ingested = useDemoStore((s) => s.ingested);
  const actionExecuted = useDemoStore((s) => s.actionExecuted);
  const evaluation = useDemoStore((s) => s.evaluation);
  const setPhase = useDemoStore((s) => s.setPhase);
  const setAiMode = useDemoStore((s) => s.setAiMode);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const [archOpen, setArchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070d18]/95 backdrop-blur-md">
      <div className="mx-auto max-w-[1480px] px-4 pt-3 pb-0 sm:px-6">
        {/* Top Row: Title + AI Mode Toggle + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.15)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                  Ontology + Harness 意思決定デモ（広域警戒監視任務 MSN-01）
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    actionExecuted
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : evaluation.hasCascadeRisk
                        ? "border-rose-500/50 bg-rose-500/15 text-rose-200"
                        : "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      actionExecuted
                        ? "bg-cyan-400"
                        : evaluation.hasCascadeRisk
                          ? "bg-rose-400 animate-pulse"
                          : "bg-emerald-400"
                    }`}
                    aria-hidden="true"
                  />
                  {actionExecuted
                    ? "手配承認済 (TSK-104)"
                    : evaluation.hasCascadeRisk
                      ? "連鎖リスク検知中"
                      : "部品充足・正常"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                防衛・兵站オペレーション支援基盤 | オントロジー関係推論 × 決定論ルール検証 × Human-in-the-Loop
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* AI Mode Toggle */}
            <div
              role="group"
              aria-label="AIモード切替"
              className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5"
            >
              <button
                type="button"
                aria-pressed={aiMode === "mock"}
                onClick={() => setAiMode("mock")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  aiMode === "mock"
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>モックAIモード（API不要）</span>
              </button>
              <button
                type="button"
                aria-pressed={aiMode === "gemini"}
                onClick={() => setAiMode("gemini")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  aiMode === "gemini"
                    ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gemini API実稼働モード</span>
              </button>
            </div>

            {/* System Architecture Button */}
            <button
              type="button"
              onClick={() => setArchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-400 hover:bg-sky-500/25"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>システム構造図</span>
            </button>

            {/* Reset Demo Button */}
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-700/80"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>デモ状態をリセット</span>
            </button>
          </div>
        </div>

        {/* Bottom Row: Phase Tabs + Always-visible Mini Architecture Flow */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <nav aria-label="デモフェーズ切替" className="-mb-px min-w-0 flex-1 overflow-x-auto">
            <div
              role="tablist"
              aria-label="オペレーションフェーズ"
              className="flex min-w-max items-center gap-1"
            >
              {PHASES.map((item) => {
                const Icon = item.icon;
                const isSelected = phase === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`phase-tab-${item.id}`}
                    aria-selected={isSelected}
                    onClick={() => setPhase(item.id)}
                    className={`relative inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                      isSelected
                        ? "text-cyan-300"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.id === 0 && ingested && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                        注入済
                      </span>
                    )}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[3px] rounded-t bg-cyan-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="shrink-0 pb-2">
            <MiniArchitectureFlow />
          </div>
        </div>
      </div>
      <SystemArchitectureModal open={archOpen} onClose={() => setArchOpen(false)} />
    </header>
  );
}
