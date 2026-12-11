"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  LayoutGrid,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import {
  LOGISTICS_INTRO,
  THREE_WAY_COMPARISON,
} from "@/data/ontologyScenario";

interface Act0IntroSectionProps {
  onNext: () => void;
  onOpenPremise: () => void;
}

export function Act0IntroSection({
  onNext,
  onOpenPremise,
}: Act0IntroSectionProps) {
  const [ranWithout, setRanWithout] = useState(false);
  const [stepWith, setStepWith] = useState(0);
  const [commanderApproved, setCommanderApproved] = useState(false);

  const handleRunWithOntology = () => {
    setCommanderApproved(false);
    setStepWith(LOGISTICS_INTRO.withOntology.steps.length);
  };

  return (
    <section className="animate-reveal space-y-6">
      {/* 1. 緊急部品手配ミニデモ（AIエージェント同士の比較） */}
      <div className="rounded-2xl border border-slate-700 bg-[#0b1322] p-5 sm:p-7 shadow-xl space-y-5">
        <div className="space-y-2">
          <span className="inline-flex items-center rounded-full border border-indigo-400/50 bg-indigo-500/15 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-indigo-200">
            Act 0：導入（30秒で直感をつかむ）
          </span>
          <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white leading-snug">
            同じ依頼・同じ手配ツールを持つAIエージェントでも、「オントロジー＋ハーネス」の有無で結果がどう変わるか？
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            左右のボタンを押して、緊急部品手配におけるAIエージェントの振る舞いの違いを体験してください。
          </p>
        </div>

        <div className="rounded-xl border-2 border-amber-300 bg-amber-950/35 px-5 py-4 text-sm sm:text-base text-amber-50 shadow-[0_0_24px_rgba(252,211,77,0.2)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-amber-300/30">
            <button
              type="button"
              onClick={onOpenPremise}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-200 bg-amber-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-300 cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4" />
              前提スライド（MSN-01の舞台・制約・データ）を見る
            </button>
            <span className="text-xs font-bold text-amber-200">
              ※詳細を先に確認したい場合はこちら
            </span>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-amber-300">発生状況：</strong>
              {LOGISTICS_INTRO.situation}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* 左：オントロジー＋ハーネスなし */}
          <div className="rounded-2xl border-2 border-rose-500/40 bg-rose-950/10 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 text-base sm:text-lg font-extrabold text-rose-100">
                <Bot className="h-5 w-5 text-rose-400 shrink-0 mt-1" />
                <span>{LOGISTICS_INTRO.withoutOntology.title}</span>
              </div>
              <span className="shrink-0 rounded-full border border-rose-400/50 bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-100">
                {LOGISTICS_INTRO.withoutOntology.badge}
              </span>
            </div>

            <div className="rounded-xl border border-rose-500/30 bg-[#050911] p-3.5 space-y-1.5">
              <div className="text-xs font-extrabold text-rose-300">
                {LOGISTICS_INTRO.withoutOntology.promptLabel}
              </div>
              <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm leading-relaxed text-slate-200">
                {LOGISTICS_INTRO.withoutOntology.promptText}
              </pre>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRanWithout(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-rose-400/70 bg-rose-600/80 px-4 py-3 text-sm sm:text-base font-extrabold text-white hover:bg-rose-500 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                オントロジーなしAIを実行する
              </button>
              {ranWithout && (
                <button
                  type="button"
                  onClick={() => setRanWithout(false)}
                  aria-label="リセット"
                  className="rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-3 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            {ranWithout && (
              <div className="animate-reveal space-y-3">
                <ol className="space-y-2.5">
                  {LOGISTICS_INTRO.withoutOntology.steps.map((s) => (
                    <li
                      key={s.action}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm sm:text-base ${
                        s.status === "error"
                          ? "border-rose-500/60 bg-rose-950/40 text-rose-100"
                          : s.status === "warn"
                            ? "border-amber-400/50 bg-amber-950/30 text-amber-100"
                            : "border-slate-700 bg-slate-950/80 text-slate-100"
                      }`}
                    >
                      {s.status === "error" ? (
                        <XCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                      ) : s.status === "warn" ? (
                        <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-extrabold">{s.action}</div>
                        <div className="text-xs sm:text-sm opacity-90 mt-0.5 leading-relaxed">
                          {s.detail}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="rounded-xl border border-rose-500/50 bg-rose-950/30 px-4 py-3 text-xs sm:text-sm font-bold text-rose-200">
                  結果：{LOGISTICS_INTRO.withoutOntology.outcome}
                </div>
              </div>
            )}
          </div>

          {/* 右：オントロジー＋実行統制ハーネスあり */}
          <div className="rounded-2xl border-2 border-cyan-400/50 bg-cyan-950/10 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 text-base sm:text-lg font-extrabold text-cyan-100">
                <Sparkles className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                <span>{LOGISTICS_INTRO.withOntology.title}</span>
              </div>
              <span className="shrink-0 rounded-full border border-cyan-400/50 bg-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-100">
                {LOGISTICS_INTRO.withOntology.badge}
              </span>
            </div>

            <div className="rounded-xl border border-cyan-500/30 bg-[#050911] p-3.5 space-y-1.5">
              <div className="text-xs font-extrabold text-cyan-300">
                {LOGISTICS_INTRO.withOntology.promptLabel}
              </div>
              <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm leading-relaxed text-cyan-100">
                {LOGISTICS_INTRO.withOntology.promptText}
              </pre>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRunWithOntology}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-cyan-400/70 bg-cyan-600 px-4 py-3 text-sm sm:text-base font-extrabold text-slate-950 hover:bg-cyan-500 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                オントロジー＋ハーネスAIを実行する
              </button>
              {stepWith > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStepWith(0);
                    setCommanderApproved(false);
                  }}
                  aria-label="リセット"
                  className="rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-3 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            {stepWith > 0 && (
              <div className="animate-reveal space-y-3">
                <ol className="space-y-2.5">
                  {LOGISTICS_INTRO.withOntology.steps.map((s) => (
                    <li
                      key={s.action}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm sm:text-base ${
                        s.status === "approval"
                          ? "border-amber-400/60 bg-amber-950/30 text-amber-100"
                          : "border-cyan-500/40 bg-slate-950/80 text-cyan-50"
                      }`}
                    >
                      {s.status === "approval" ? (
                        <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-extrabold">{s.action}</div>
                        <div className="text-xs sm:text-sm opacity-90 mt-0.5 leading-relaxed">
                          {s.detail}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>

                {!commanderApproved ? (
                  <button
                    type="button"
                    onClick={() => setCommanderApproved(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-amber-400/70 bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
                  >
                    <UserCheck className="h-4 w-4" />
                    司令官として承認し TRN-02 緊急空輸を発令する
                  </button>
                ) : (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    司令官承認完了：TRN-02（48h）で手配確定。{LOGISTICS_INTRO.withOntology.outcome}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. 3軸比較表：DWH / RAG・文書注入 / オントロジー */}
      <div className="rounded-2xl border border-slate-700 bg-[#0b1322] p-5 sm:p-7 shadow-xl space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-extrabold text-white">
            なぜ「DWH」や「RAG（文書プロンプト投入）」だけでは足りないのか？
          </h3>
          <p className="text-sm text-slate-300">
            既存の3つのアプローチを比較すると、AIエージェントの業務完遂に必要なピースが見えてきます。
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-700 text-slate-300">
                <th className="py-3 pr-4 font-extrabold">比較軸</th>
                <th className="py-3 px-4 font-extrabold text-slate-200">
                  DWH / BI 集約
                </th>
                <th className="py-3 px-4 font-extrabold text-amber-300">
                  RAG / ルール文書注入
                </th>
                <th className="py-3 pl-4 font-extrabold text-cyan-300">
                  オントロジー＋実行統制ハーネス
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {THREE_WAY_COMPARISON.map((row) => (
                <tr key={row.axis}>
                  <td className="py-3.5 pr-4 font-bold text-white whitespace-nowrap">
                    {row.axis}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 leading-relaxed">
                    {row.dwh}
                  </td>
                  <td className="py-3.5 px-4 text-amber-100/90 leading-relaxed">
                    {row.rag}
                  </td>
                  <td className="py-3.5 pl-4 text-cyan-100 font-semibold leading-relaxed">
                    {row.ontology}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm sm:text-base font-extrabold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            次へ：前提スライド（MSN-01 任務の詳細）
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
