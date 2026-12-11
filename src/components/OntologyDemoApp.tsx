"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckSquare,
  FileCode2,
  GitBranch,
  LayoutGrid,
  RefreshCw,
  Wifi,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import {
  getMockConditionReport,
  type ConditionId,
  type ExecutionMode,
  type SimParams,
} from "@/data/ontologyScenario";
import {
  PremiseSlideView,
  type SlideTheme,
} from "@/components/PremiseSlideView";
import { AnswerSlideView } from "@/components/AnswerSlideView";
import { Act0IntroSection } from "@/components/Act0IntroSection";
import { Act1OntologyLab } from "@/components/Act1OntologyLab";
import {
  Act2ComparisonSim,
  type ConditionAiRunState,
} from "@/components/Act2ComparisonSim";
import { Act3SummarySection } from "@/components/Act3SummarySection";
import { DataSourceModal } from "@/components/DataSourceModal";

type StepId = "act0_intro" | "act1_lab" | "act2_sim" | "act3_summary";
type ConnectionState = "idle" | "connecting" | "connected" | "error";

const NAV_STEPS: { id: StepId; short: string; label: string }[] = [
  { id: "act0_intro", short: "0", label: "Act 0：導入（30秒比較）" },
  { id: "act1_lab", short: "1", label: "Act 1：構造ラボ（グラフ操作）" },
  { id: "act2_sim", short: "2", label: "Act 2：3条件同時比較（メイン）" },
  { id: "act3_summary", short: "3", label: "Act 3：まとめ＆設計の型" },
];

const INITIAL_RUN_STATES: Record<ConditionId, ConditionAiRunState> = {
  none: { status: "idle", reportText: "", latencyMs: null },
  doc_only: { status: "idle", reportText: "", latencyMs: null },
  ontology: { status: "idle", reportText: "", latencyMs: null },
};

export function OntologyDemoApp() {
  const [activeStep, setActiveStep] = useState<StepId>("act0_intro");
  const [slideTheme, setSlideTheme] = useState<SlideTheme>("dark");
  const toggleSlideTheme = useCallback(() => {
    setSlideTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const [executionMode, setExecutionMode] = useState<ExecutionMode>("mock");
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("idle");
  const [activeModelName, setActiveModelName] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean>(false);
  const [pingLatencyMs, setPingLatencyMs] = useState<number | null>(null);
  const [isPinging, setIsPinging] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [simParams, setSimParams] = useState<SimParams>({
    deadlineHours: 72,
    replenishmentHours: 96,
    rmtStock: 1,
    requiredQty: 2,
  });

  const [runStates, setRunStates] =
    useState<Record<ConditionId, ConditionAiRunState>>(INITIAL_RUN_STATES);

  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [sourceTabId, setSourceTabId] = useState("ontology");
  const [premiseModalOpen, setPremiseModalOpen] = useState(false);
  const [answerModalOpen, setAnswerModalOpen] = useState(false);

  const premiseDialogRef = useRef<HTMLDialogElement | null>(null);
  const answerDialogRef = useRef<HTMLDialogElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ontology-demo")
      .then((r) => r.json())
      .then((data: { ok?: boolean; model?: string; configured?: boolean }) => {
        if (!cancelled && data.ok) {
          if (data.model) setActiveModelName(data.model);
          setAiConfigured(Boolean(data.configured));
          if (data.configured) {
            setExecutionMode("ai");
          }
        }
      })
      .catch(() => {
        // 取得失敗時はローカルモックのまま
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const dialog = premiseDialogRef.current;
    if (!dialog) return;
    if (premiseModalOpen && !dialog.open) dialog.showModal();
    else if (!premiseModalOpen && dialog.open) dialog.close();
  }, [premiseModalOpen]);

  useEffect(() => {
    const dialog = answerDialogRef.current;
    if (!dialog) return;
    if (answerModalOpen && !dialog.open) dialog.showModal();
    else if (!answerModalOpen && dialog.open) dialog.close();
  }, [answerModalOpen]);

  const cancelInFlight = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  useEffect(() => () => cancelInFlight(), [cancelInFlight]);

  const navigateStep = (next: StepId) => {
    setActiveStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSources = (tabId = "ontology") => {
    setSourceTabId(tabId);
    setSourceModalOpen(true);
  };

  const resetRuns = useCallback(() => {
    cancelInFlight();
    setRunStates(INITIAL_RUN_STATES);
    setAiError(null);
  }, [cancelInFlight]);

  const handleModeChange = useCallback(
    (nextMode: ExecutionMode) => {
      cancelInFlight();
      setExecutionMode(nextMode);
      setAiError(null);
      setIsPinging(false);
      setConnectionState("idle");
      setPingLatencyMs(null);
      setRunStates(INITIAL_RUN_STATES);
    },
    [cancelInFlight]
  );

  const handlePing = useCallback(async () => {
    setIsPinging(true);
    setConnectionState("connecting");
    setAiError(null);
    try {
      const res = await fetch("/api/ontology-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping" }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        latencyMs?: number;
        model?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "疎通テストに失敗しました。");
      }
      setConnectionState("connected");
      setPingLatencyMs(data.latencyMs ?? null);
      if (data.model) setActiveModelName(data.model);
    } catch (err) {
      setConnectionState("error");
      setAiError(
        err instanceof Error ? err.message : "疎通テストに失敗しました。"
      );
    } finally {
      setIsPinging(false);
    }
  }, []);

  const handleRunCondition = useCallback(
    async (condition: ConditionId) => {
      setAiError(null);
      setRunStates((prev) => ({
        ...prev,
        [condition]: {
          status: "running",
          reportText: "",
          latencyMs: null,
        },
      }));

      if (executionMode === "mock") {
        const start = performance.now();
        setTimeout(() => {
          const text = getMockConditionReport(condition, simParams);
          setRunStates((prev) => ({
            ...prev,
            [condition]: {
              status: "done",
              reportText: text,
              latencyMs: Math.round(performance.now() - start) + 120,
            },
          }));
        }, 180);
        return;
      }

      try {
        const res = await fetch("/api/ontology-demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "run_condition",
            condition,
            ...simParams,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          reportText?: string;
          latencyMs?: number;
          model?: string;
          systemInstruction?: string;
          sentPrompt?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          throw new Error(data.error ?? "AI実行に失敗しました。");
        }
        const usedModel = data.model ?? activeModelName ?? "gemini";
        if (data.model) setActiveModelName(data.model);
        setConnectionState("connected");
        const routeLabel =
          condition === "ontology"
            ? `① 決定論ハーネス事前計算 → ② Gemini API (${usedModel})`
            : `アプリ → Gemini API (${usedModel}) へ直接送信`;
        setRunStates((prev) => ({
          ...prev,
          [condition]: {
            status: "done",
            reportText: data.reportText ?? "",
            latencyMs: data.latencyMs ?? null,
            requestTrace:
              data.sentPrompt !== undefined
                ? {
                    routeLabel,
                    model: usedModel,
                    systemInstruction: data.systemInstruction ?? "",
                    sentPrompt: data.sentPrompt,
                  }
                : undefined,
          },
        }));
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "AI実行に失敗しました。";
        setAiError(msg);
        setRunStates((prev) => ({
          ...prev,
          [condition]: {
            status: "error",
            reportText: "",
            latencyMs: null,
            errorMessage: msg,
          },
        }));
      }
    },
    [activeModelName, executionMode, simParams]
  );

  const handleRunAll = useCallback(async () => {
    setAiError(null);
    const conditions: ConditionId[] = ["none", "doc_only", "ontology"];

    if (executionMode === "mock") {
      setRunStates({
        none: { status: "running", reportText: "", latencyMs: null },
        doc_only: { status: "running", reportText: "", latencyMs: null },
        ontology: { status: "running", reportText: "", latencyMs: null },
      });
      setTimeout(() => {
        setRunStates({
          none: {
            status: "done",
            reportText: getMockConditionReport("none", simParams),
            latencyMs: 140,
          },
          doc_only: {
            status: "done",
            reportText: getMockConditionReport("doc_only", simParams),
            latencyMs: 165,
          },
          ontology: {
            status: "done",
            reportText: getMockConditionReport("ontology", simParams),
            latencyMs: 130,
          },
        });
      }, 240);
      return;
    }

    cancelInFlight();
    const controller = new AbortController();
    abortRef.current = controller;

    setRunStates({
      none: { status: "running", reportText: "", latencyMs: null },
      doc_only: { status: "running", reportText: "", latencyMs: null },
      ontology: { status: "running", reportText: "", latencyMs: null },
    });

    try {
      const res = await fetch("/api/ontology-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "run_all",
          ...simParams,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        model?: string;
        results?: Array<{
          condition: ConditionId;
          reportText: string;
          latencyMs: number;
          model?: string;
          systemInstruction?: string;
          sentPrompt?: string;
        }>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.results) {
        throw new Error(data.error ?? "一括AI実行に失敗しました。");
      }
      if (data.model) setActiveModelName(data.model);
      setConnectionState("connected");
      const nextStates: Record<ConditionId, ConditionAiRunState> = {
        ...INITIAL_RUN_STATES,
      };
      for (const r of data.results) {
        if (conditions.includes(r.condition)) {
          const usedModel = r.model ?? data.model ?? activeModelName ?? "gemini";
          const routeLabel =
            r.condition === "ontology"
              ? `① 決定論ハーネス事前計算 → ② Gemini API (${usedModel})`
              : `アプリ → Gemini API (${usedModel}) へ直接送信`;
          nextStates[r.condition] = {
            status: "done",
            reportText: r.reportText,
            latencyMs: r.latencyMs,
            requestTrace:
              r.sentPrompt !== undefined
                ? {
                    routeLabel,
                    model: usedModel,
                    systemInstruction: r.systemInstruction ?? "",
                    sentPrompt: r.sentPrompt,
                  }
                : undefined,
          };
        }
      }
      setRunStates(nextStates);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      const msg =
        err instanceof Error ? err.message : "一括AI実行に失敗しました。";
      setAiError(msg);
      setRunStates({
        none: { status: "error", reportText: "", latencyMs: null, errorMessage: msg },
        doc_only: { status: "error", reportText: "", latencyMs: null, errorMessage: msg },
        ontology: { status: "error", reportText: "", latencyMs: null, errorMessage: msg },
      });
    }
  }, [activeModelName, cancelInFlight, executionMode, simParams]);

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100 flex flex-col">
      {/* 固定ヘッダー */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070d18]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6 space-y-3">
          {/* 上段：タイトル＋モード切替＋補助モーダルボタン */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.15)]">
                <GitBranch className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  オントロジー体験デモ（広域警戒監視任務 MSN-01）
                </h1>
                <p className="text-xs text-slate-400">
                  オブジェクト × 関連 × 実行統制ハーネスが AI エージェントの業務完遂をどう変えるか
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* 実行モード切替 */}
              <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => handleModeChange("ai")}
                  disabled={!aiConfigured}
                  title={
                    aiConfigured
                      ? "GEMINI_API_KEY を使用して外部AIへ接続"
                      : "GEMINI_API_KEY が未設定のためモックのみ利用可"
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                    executionMode === "ai"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Wifi className="h-3.5 w-3.5" />
                  外部AI ({activeModelName ?? "Gemini"})
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("mock")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    executionMode === "mock"
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <WifiOff className="h-3.5 w-3.5" />
                  ダミー（ローカルモック）
                </button>
              </div>

              {executionMode === "ai" && (
                <button
                  type="button"
                  onClick={handlePing}
                  disabled={isPinging}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400 cursor-pointer"
                >
                  {isPinging ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5 text-cyan-400" />
                  )}
                  {connectionState === "connected" && pingLatencyMs !== null
                    ? `疎通OK (${pingLatencyMs}ms)`
                    : "接続テスト"}
                </button>
              )}

              {/* モーダル群 */}
              <button
                type="button"
                onClick={() => openSources("ontology")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400 cursor-pointer"
              >
                <FileCode2 className="h-3.5 w-3.5 text-cyan-400" />
                原票・ontology.json
              </button>
              <button
                type="button"
                onClick={() => setPremiseModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400 cursor-pointer"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-indigo-400" />
                前提スライド
              </button>
              <button
                type="button"
                onClick={() => setAnswerModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-emerald-400 cursor-pointer"
              >
                <CheckSquare className="h-3.5 w-3.5 text-emerald-400" />
                正解スライド
              </button>
            </div>
          </div>

          {/* エラーバナー */}
          {aiError && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/50 bg-rose-950/40 px-4 py-2 text-xs text-rose-200">
              <span>{aiError}</span>
              <button
                type="button"
                onClick={() => setAiError(null)}
                className="text-rose-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 下段：ステップナビゲーション */}
          <nav aria-label="デモステップ" className="flex flex-wrap gap-2">
            {NAV_STEPS.map((step) => {
              const active = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => navigateStep(step.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.18)]"
                      : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-md font-mono text-[11px] font-extrabold ${
                      active
                        ? "bg-cyan-400 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {step.short}
                  </span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
        {activeStep === "act0_intro" && (
          <Act0IntroSection
            onNext={() => navigateStep("act1_lab")}
            onOpenPremise={() => setPremiseModalOpen(true)}
          />
        )}
        {activeStep === "act1_lab" && (
          <Act1OntologyLab
            onPrev={() => navigateStep("act0_intro")}
            onNext={() => navigateStep("act2_sim")}
            onOpenSources={openSources}
          />
        )}
        {activeStep === "act2_sim" && (
          <Act2ComparisonSim
            executionMode={executionMode}
            activeModelName={activeModelName}
            simParams={simParams}
            onChangeSimParams={setSimParams}
            runStates={runStates}
            onRunCondition={handleRunCondition}
            onRunAll={handleRunAll}
            onResetRuns={resetRuns}
            onPrev={() => navigateStep("act1_lab")}
            onNext={() => navigateStep("act3_summary")}
            onOpenSources={openSources}
          />
        )}
        {activeStep === "act3_summary" && (
          <Act3SummarySection
            onPrev={() => navigateStep("act2_sim")}
            onRestart={() => navigateStep("act0_intro")}
            onOpenSources={openSources}
          />
        )}
      </main>

      {/* 原票モーダル */}
      <DataSourceModal
        open={sourceModalOpen}
        activeTab={sourceTabId}
        onSelectTab={setSourceTabId}
        onClose={() => setSourceModalOpen(false)}
      />

      {/* 前提スライドモーダル */}
      <dialog
        ref={premiseDialogRef}
        onClose={() => setPremiseModalOpen(false)}
        onClick={(e) => {
          if (e.target === premiseDialogRef.current) setPremiseModalOpen(false);
        }}
        className="m-auto w-[min(95vw,1080px)] max-h-[90vh] rounded-2xl border border-slate-700 bg-transparent p-0"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setPremiseModalOpen(false)}
            aria-label="閉じる"
            className="absolute right-4 top-4 z-10 rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <PremiseSlideView
            theme={slideTheme}
            onToggleTheme={toggleSlideTheme}
            onOpenSources={(tab) => {
              setPremiseModalOpen(false);
              openSources(tab);
            }}
            inModal
          />
        </div>
      </dialog>

      {/* 正解スライドモーダル */}
      <dialog
        ref={answerDialogRef}
        onClose={() => setAnswerModalOpen(false)}
        onClick={(e) => {
          if (e.target === answerDialogRef.current) setAnswerModalOpen(false);
        }}
        className="m-auto w-[min(95vw,980px)] max-h-[90vh] rounded-2xl border border-slate-700 bg-transparent p-0"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setAnswerModalOpen(false)}
            aria-label="閉じる"
            className="absolute right-4 top-4 z-10 rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <AnswerSlideView
            theme={slideTheme}
            onToggleTheme={toggleSlideTheme}
          />
        </div>
      </dialog>
    </div>
  );
}
