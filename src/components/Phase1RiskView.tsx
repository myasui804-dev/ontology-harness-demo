"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  ShieldAlert,
} from "lucide-react";
import { OntologyGraph } from "@/components/OntologyGraph";
import { useDemoStore } from "@/store/useDemoStore";

export function Phase1RiskView() {
  const mission = useDemoStore((s) => s.mission);
  const asset = useDemoStore((s) => s.asset);
  const part = useDemoStore((s) => s.part);
  const depots = useDemoStore((s) => s.depots);
  const evaluation = useDemoStore((s) => s.evaluation);
  const setPhase = useDemoStore((s) => s.setPhase);

  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const depMain = depots.find((d) => d.id === "DEP-MAIN") ?? depots[1];

  return (
    <section aria-labelledby="phase1-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="phase1-heading" className="text-base font-bold text-slate-100">
            Phase 1: 連鎖リスクの決定論的検知（オントロジー可視化）
          </h2>
          <p className="text-xs text-slate-400">
            AIに丸投げせず、まずハーネスの決定論ロジックが拠点在庫・補充リードタイム・任務期限を評価し、稼働率低下の連鎖経路を特定します。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPhase(2)}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-500/30 sm:text-sm"
        >
          <span>Phase 2: What-if & AI比較へ進む</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Deterministic Warning / Healthy Banner */}
      {evaluation.hasCascadeRisk ? (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-rose-500/70 bg-rose-950/50 p-4 shadow-[0_0_24px_rgba(244,63,94,0.18)]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-rose-500/25 px-2 py-0.5 text-[11px] font-bold text-rose-200 border border-rose-400/40">
                  HARNESS CRITICAL ALERT
                </span>
                <h3 className="text-sm font-bold text-rose-100">
                  {mission.deadlineHours}時間後に部品が{evaluation.shortageQty}個不足し、{asset.id}の稼働率が{asset.availability}%→50%へ低下する連鎖リスク
                </h3>
              </div>
              <p className="mt-1 text-xs text-rose-200/90">
                判定式: DEP-RMT在庫({depRmt.prt01Stock}) + 期限内補充({evaluation.inTimeReplenishmentQty} / 次回{depRmt.nextReplenishmentHours}h後) &lt; 所要数({part.requiredQty})
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/80 px-3 py-1.5 text-right font-mono text-xs text-rose-200">
            <div>影響経路: MSN-01 → AST-01 → PRT-01 → DEP-RMT</div>
          </div>
        </div>
      ) : (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-500/60 bg-emerald-950/40 p-4"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-emerald-100">
              正常：期限内に部品所要数が充足されています
            </h3>
            <p className="mt-1 text-xs text-emerald-200/90">{evaluation.riskSummary}</p>
          </div>
        </div>
      )}

      {/* Ontology Graph + Deterministic Breakdown */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <OntologyGraph />
        </div>

        <aside className="space-y-3 rounded-xl border border-slate-800 bg-[#0b1322] p-4 xl:col-span-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <ShieldAlert className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-100">
              ハーネス決定論ルール評価
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
              <div className="font-mono text-[10px] text-slate-400">RULE-01 · 期限内充足チェック</div>
              <div className="mt-1 font-mono text-xs text-slate-100">
                在庫({depRmt.prt01Stock}) + 期限内補充({evaluation.inTimeReplenishmentQty}) ={" "}
                <span className={evaluation.hasCascadeRisk ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
                  {evaluation.effectiveRmtStock}個
                </span>{" "}
                / 所要 {part.requiredQty}個
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                定期補充予定({depRmt.nextReplenishmentHours}h後) &lt;= 任務期限({mission.deadlineHours}h後) →{" "}
                {evaluation.inTimeReplenishmentQty > 0 ? "成立" : "不成立 (0個)"}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
              <div className="font-mono text-[10px] text-slate-400">RULE-02 · 機体稼働率インパクト</div>
              <div className="mt-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-200">
                  <Cpu className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  {asset.id} 予測稼働率
                </span>
                <span
                  className={`font-mono text-sm font-bold ${
                    evaluation.hasCascadeRisk ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {asset.availability}% → {evaluation.projectedAvailability}%
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
              <div className="font-mono text-[10px] text-slate-400">RULE-03 · 代替補給ポテンシャル</div>
              <div className="mt-1 text-slate-200">
                本土補給拠点({depMain.id}) 在庫:{" "}
                <span className="font-mono font-bold text-emerald-300">{depMain.prt01Stock}個</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                輸送ルート候補: TRN-01 (表面36h→複合制約で実効78h・除外) / TRN-02 (48h・適合)
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
