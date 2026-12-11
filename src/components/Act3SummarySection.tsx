"use client";

import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Database,
  FileCode2,
  FileText,
  GitBranch,
  RotateCcw,
} from "lucide-react";
import {
  EMPIRICAL_RESULTS,
  OO_DESIGN_BLUEPRINT,
} from "@/data/ontologyScenario";

interface Act3SummarySectionProps {
  onPrev: () => void;
  onRestart: () => void;
  onOpenSources: (tabId?: string) => void;
}

const ARCH_DIFF_CARDS = [
  {
    icon: Database,
    title: "普通の「ER図 ＋ API ＋ RBAC」",
    accent: "text-slate-200 border-slate-600 bg-slate-900/80",
    points: [
      "1つの業務アプリ内部のDB設計・画面操作に閉じている。",
      "装備台帳・整備日報・安全輸送規定が別システムに分かれると、横断の加算ルールを人間が都度コードで書き継ぐ必要がある。",
      "AIエージェントが自律的に辿れる意味定義・承認枠になっていない。",
    ],
  },
  {
    icon: FileText,
    title: "「RAG / ルール文書のプロンプト投入」",
    accent: "text-amber-200 border-amber-500/40 bg-amber-950/20",
    points: [
      "規程テキストを全文プロンプトに貼っても、非構造化テキストの読解をLLMに任せる点は同じ。",
      "複数文書にまたがる計算（基本28h ＋ Class-1.4S換装28h ＋ 夜間待機18h ＝ 74h）を正確に合成できないケースが多い。",
      "運用規則が増えるたびに長大なプロンプトを書き直す必要があり破綻しやすい。",
    ],
  },
  {
    icon: GitBranch,
    title: "オントロジー＋決定論ハーネス",
    accent: "text-cyan-200 border-cyan-400/60 bg-cyan-950/25",
    points: [
      "Mission / Asset / Part / Depot / Transport をオブジェクト化し、属性・制約・アクションをカプセル化。",
      "関連グラフを決定論ハーネスが自動探索し、74h超過のTRN-01を実行前にルール除外する。",
      "AIには検証済み確定ファクトのみを渡し、司令官承認ゲートと監査ログで安全に業務を完遂できる。",
    ],
  },
];

export function Act3SummarySection({
  onPrev,
  onRestart,
  onOpenSources,
}: Act3SummarySectionProps) {
  return (
    <section className="animate-reveal space-y-6">
      {/* 1. 3条件比較の実測まとめ */}
      <div className="rounded-2xl border border-slate-700 bg-[#0b1322] p-5 sm:p-7 shadow-xl space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-emerald-200">
              Act 3：まとめ ＆ 設計の型
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
              3条件比較の総括（MSN-01 緊急補給シナリオ）
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenSources("ontology")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-bold text-slate-100 hover:border-cyan-400 hover:text-cyan-200 cursor-pointer"
          >
            <FileCode2 className="h-4 w-4 text-cyan-400" />
            ontology.json を確認
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-700 text-slate-300">
                <th className="py-3 pr-4 font-extrabold">評価指標</th>
                <th className="py-3 px-4 font-extrabold text-rose-300">
                  条件1：裸のプロンプト
                </th>
                <th className="py-3 px-4 font-extrabold text-amber-300">
                  条件2：文書注入（RAG）
                </th>
                <th className="py-3 pl-4 font-extrabold text-cyan-300">
                  条件3：オントロジー＋ハーネス
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {EMPIRICAL_RESULTS.map((row) => (
                <tr key={row.metric}>
                  <td className="py-3.5 pr-4 font-bold text-white">
                    {row.metric}
                  </td>
                  <td className="py-3.5 px-4 text-rose-200">{row.none}</td>
                  <td className="py-3.5 px-4 text-amber-200">{row.docOnly}</td>
                  <td className="py-3.5 pl-4 font-semibold text-cyan-200">
                    {row.ontology}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. アーキテクチャの違い */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {ARCH_DIFF_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className={`rounded-2xl border p-5 space-y-3 ${card.accent}`}
            >
              <div className="flex items-center gap-2 text-base font-extrabold">
                <Icon className="h-5 w-5 shrink-0" />
                <span>{card.title}</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-200">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 opacity-80" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* 3. オントロジー設計の型 */}
      <div className="rounded-2xl border border-slate-700 bg-[#0b1322] p-5 sm:p-7 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-white">
          <ClipboardList className="h-5 w-5 text-cyan-400" />
          実務に持ち帰る「オントロジー＋ハーネス設計の4ステップ」
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {OO_DESIGN_BLUEPRINT.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 space-y-1.5"
            >
              <div className="text-sm font-extrabold text-cyan-300">
                {item.step}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Act 2 へ戻る
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Act 0（最初から）に戻る
          </button>
        </div>
      </div>
    </section>
  );
}
