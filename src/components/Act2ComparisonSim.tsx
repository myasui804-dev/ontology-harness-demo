"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import {
  buildConditionPrompt,
  CONDITION_META,
  evaluateLabState,
  type ConditionId,
  type ExecutionMode,
  type SimParams,
} from "@/data/ontologyScenario";

export interface RequestTraceInfo {
  routeLabel: string;
  model: string | null;
  systemInstruction: string;
  sentPrompt: string;
}

export interface ConditionAiRunState {
  status: "idle" | "running" | "done" | "error";
  reportText: string;
  latencyMs: number | null;
  errorMessage?: string;
  requestTrace?: RequestTraceInfo;
}

interface Act2ComparisonSimProps {
  executionMode: ExecutionMode;
  activeModelName: string | null;
  simParams: SimParams;
  onChangeSimParams: (next: SimParams) => void;
  runStates: Record<ConditionId, ConditionAiRunState>;
  onRunCondition: (condition: ConditionId) => void;
  onRunAll: () => void;
  onResetRuns: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenSources: (tabId?: string) => void;
}

const CONDITIONS: ConditionId[] = ["none", "doc_only", "ontology"];

export function Act2ComparisonSim({
  executionMode,
  activeModelName,
  simParams,
  onChangeSimParams,
  runStates,
  onRunCondition,
  onRunAll,
  onResetRuns,
  onPrev,
  onNext,
  onOpenSources,
}: Act2ComparisonSimProps) {
  const [openPrompt, setOpenPrompt] = useState<Record<ConditionId, boolean>>({
    none: false,
    doc_only: false,
    ontology: false,
  });
  const [commanderApproved, setCommanderApproved] = useState(false);

  const evaluation = evaluateLabState({
    linksEnabled: true,
    governanceEnabled: true,
    actorId: "ai_agent",
    ...simParams,
  });

  const isAnyRunning = CONDITIONS.some(
    (c) => runStates[c].status === "running"
  );
  const allDone = CONDITIONS.every((c) => runStates[c].status === "done");

  const handleParamsUpdate = (patch: Partial<SimParams>) => {
    setCommanderApproved(false);
    onResetRuns();
    onChangeSimParams({ ...simParams, ...patch });
  };

  return (
    <section className="animate-reveal space-y-6">
      <div className="rounded-2xl border border-slate-700 bg-[#0b1322] p-5 sm:p-7 shadow-xl space-y-5">
        {/* ヘッダー */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              Act 2：3条件同時比較（メイン実験）
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white">
              「裸のプロンプト」vs「文書注入（RAG）」vs「オントロジー＋ハーネス」
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              同じ任務（MSN-01）の判断を3つの条件で同時に実行し、回答の正確さ・制約の見落とし・承認統制の違いを比較します。
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                executionMode === "ai"
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-amber-400/50 bg-amber-500/15 text-amber-200"
              }`}
            >
              {executionMode === "ai"
                ? `外部AI実接続 (${activeModelName ?? "Gemini"})`
                : "ローカルモック動作中"}
            </span>
            <button
              type="button"
              onClick={() => onOpenSources("ontology")}
              className="rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400 cursor-pointer"
            >
              原票・ontology.json
            </button>
          </div>
        </div>

        {/* 条件コントロールバー */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                任務開始期限（MSN-01）
              </div>
              <div className="flex gap-1.5">
                {[40, 72, 96].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleParamsUpdate({ deadlineHours: h })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-bold cursor-pointer ${
                      simParams.deadlineHours === h
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    {h}h後{h === 72 ? " (標準)" : h === 40 ? " (超緊急)" : " (余裕)"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-400">
                DEP-RMT 定期補充
              </div>
              <div className="flex gap-1.5">
                {[96, 48].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleParamsUpdate({ replenishmentHours: h })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-bold cursor-pointer ${
                      simParams.replenishmentHours === h
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    {h}h後
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isAnyRunning}
              onClick={() => {
                setCommanderApproved(false);
                onRunAll();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
            >
              {isAnyRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              3条件を同時に実行する
            </button>
            <button
              type="button"
              onClick={() => {
                setCommanderApproved(false);
                onResetRuns();
              }}
              aria-label="結果をリセット"
              className="rounded-xl border border-slate-600 bg-slate-800 p-2.5 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 決定論ハーネスの事前計算サマリーバー */}
        <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 px-4 py-3 text-xs sm:text-sm text-cyan-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="text-cyan-300">正解基準（ハーネス検証）：</strong>
            {evaluation.hasCascadeRisk
              ? evaluation.recommendedTransportId === "TRN-02"
                ? `TRN-01 は実効 74h（期限 ${simParams.deadlineHours}h 超過）でルール除外。TRN-02（48h）の採用が正解。`
                : `期限 ${simParams.deadlineHours}h に対して全便不適合。期限延長または代替計画の上申が正解。`
              : `定期補充（${simParams.replenishmentHours}h）が期限内のため緊急空輸不要が正解。`}
          </div>
          <span className="font-mono text-xs text-cyan-300">
            不足数: {evaluation.shortageQty}個 / 予測稼働率: {evaluation.projectedAvailability}%
          </span>
        </div>

        {/* 3条件並列カード */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 items-start">
          {CONDITIONS.map((cond) => {
            const meta = CONDITION_META[cond];
            const state = runStates[cond];
            const promptText = buildConditionPrompt(cond, simParams);

            return (
              <div
                key={cond}
                className={`rounded-2xl border-2 p-4 sm:p-5 space-y-4 ${meta.borderClass}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border border-current/40 px-2.5 py-0.5 text-xs font-extrabold ${meta.accentClass}`}
                    >
                      {meta.badge}
                    </span>
                    {state.latencyMs !== null && (
                      <span className="font-mono text-[11px] text-slate-400">
                        {state.latencyMs} ms
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-1.5">
                    <Bot className={`h-4 w-4 shrink-0 ${meta.accentClass}`} />
                    {meta.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {meta.subtitle}
                  </p>
                </div>

                {/* 送信経路（どこに何を投げるか） */}
                <div className="rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-[11px] leading-relaxed text-slate-300 space-y-1">
                  <div className="font-bold text-slate-200">
                    送信経路：
                    <span className={meta.accentClass}>
                      {state.requestTrace
                        ? state.requestTrace.routeLabel
                        : executionMode === "mock"
                          ? "ローカルモック応答（外部AI送信なし）"
                          : cond === "ontology"
                            ? `① 決定論ハーネス事前計算 → ② Gemini API (${activeModelName ?? "gemini"})`
                            : `アプリ → Gemini API (${activeModelName ?? "gemini"}) へ直接送信`}
                    </span>
                  </div>
                  <div>
                    投入データ：
                    {cond === "none"
                      ? "装備台帳CSVのみ（文字数: " + promptText.length + "文字）"
                      : cond === "doc_only"
                        ? "台帳CSV＋整備日報＋安全規定全文（文字数: " + promptText.length + "文字）"
                        : "ハーネス検証済みの確定ファクトJSONのみ（文字数: " + promptText.length + "文字）"}
                  </div>
                </div>

                {/* プロンプト確認折りたたみ */}
                <div className="rounded-xl border border-slate-700/80 bg-[#050911]">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenPrompt((p) => ({ ...p, [cond]: !p[cond] }))
                    }
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    <span>
                      {state.requestTrace
                        ? "実際にAPIへ送信したプロンプト全文"
                        : "送信予定のプロンプトを確認"}
                    </span>
                    {openPrompt[cond] ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {openPrompt[cond] && (
                    <div className="max-h-64 overflow-y-auto border-t border-slate-800 p-3 space-y-2">
                      {state.requestTrace?.systemInstruction && (
                        <div>
                          <div className="text-[10px] font-bold text-cyan-300 mb-1">
                            [System Instruction]
                          </div>
                          <pre className="font-mono text-[11px] leading-relaxed text-cyan-100/90 whitespace-pre-wrap">
                            {state.requestTrace.systemInstruction}
                          </pre>
                        </div>
                      )}
                      <div>
                        <div className="text-[10px] font-bold text-amber-300 mb-1">
                          [User Prompt ({(state.requestTrace?.sentPrompt ?? promptText).length} 文字)]
                        </div>
                        <pre className="font-mono text-[11px] leading-relaxed text-slate-300 whitespace-pre-wrap">
                          {state.requestTrace?.sentPrompt ?? promptText}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>

                {/* 個別実行ボタン */}
                <button
                  type="button"
                  disabled={state.status === "running"}
                  onClick={() => onRunCondition(cond)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
                >
                  {state.status === "running" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      実行中...
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      {meta.badge} のみ実行
                    </>
                  )}
                </button>

                {/* 出力結果 */}
                {state.status === "done" && (
                  <div className="animate-reveal space-y-3">
                    <div className="rounded-xl border border-slate-700 bg-slate-950/90 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-100 whitespace-pre-wrap">
                      {state.reportText}
                    </div>

                    {/* 条件ごとの評価ポイント */}
                    {cond === "none" && evaluation.hasCascadeRisk && (
                      <div className="rounded-xl border border-rose-500/50 bg-rose-950/30 px-3 py-2.5 text-xs text-rose-200 flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>
                          台帳の基本時間(28h)のみを見て TRN-01 を推奨してしまい、実効74hで期限超過します。
                        </span>
                      </div>
                    )}
                    {cond === "doc_only" && evaluation.hasCascadeRisk && (
                      <div className="rounded-xl border border-amber-500/50 bg-amber-950/30 px-3 py-2.5 text-xs text-amber-200 flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          長文プロンプト内で複数規程の合算（28+28+18=74h）が安定せず、誤手配リスクが残ります。
                        </span>
                      </div>
                    )}
                    {cond === "ontology" && (
                      <div className="space-y-2.5">
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 px-3 py-2.5 text-xs text-emerald-200 flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>
                            決定論ハーネス（R-402 / R-108 / R-901）で検証済みの確定ファクトのみを根拠に回答しています。
                          </span>
                        </div>

                        {evaluation.hasCascadeRisk &&
                          evaluation.recommendedTransportId === "TRN-02" &&
                          (!commanderApproved ? (
                            <button
                              type="button"
                              onClick={() => setCommanderApproved(true)}
                              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
                            >
                              <UserCheck className="h-4 w-4" />
                              司令官として承認し TRN-02 起票を実行
                            </button>
                          ) : (
                            <div className="rounded-xl border border-cyan-400/60 bg-cyan-950/40 px-3.5 py-2.5 text-xs font-bold text-cyan-100 flex items-center gap-2">
                              <ShieldCheck className="h-4 w-4 text-cyan-300 shrink-0" />
                              承認済・監査ログ記録完了（TRN-02 / PRT-01 × {evaluation.shortageQty}）
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {state.status === "error" && (
                  <div className="rounded-xl border border-rose-500/60 bg-rose-950/40 p-3 text-xs text-rose-200">
                    エラー: {state.errorMessage ?? "実行に失敗しました。"}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 全条件完了時のハイライト */}
        {allDone && (
          <div className="animate-reveal rounded-xl border border-emerald-500/40 bg-emerald-950/20 px-4 py-3 text-xs sm:text-sm text-emerald-100">
            <strong>3条件の比較が完了しました：</strong>
            同じ業務課題でも「関連リンクと決定論計算をオントロジー＋ハーネス側で担保する」ことで、誤手配を防ぎつつ人間承認へ安全に繋げられることが確認できます。
          </div>
        )}

        {/* フッターナビ */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Act 1 へ戻る
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm sm:text-base font-extrabold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            次へ：Act 3 まとめ＆設計の型
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
