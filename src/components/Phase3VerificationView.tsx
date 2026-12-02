"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  GitFork,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { OntologyGraph } from "@/components/OntologyGraph";
import { downloadWorkOrderExcel } from "@/lib/exportWorkOrderExcel";
import { useDemoStore } from "@/store/useDemoStore";

export function Phase3VerificationView() {
  const mission = useDemoStore((s) => s.mission);
  const asset = useDemoStore((s) => s.asset);
  const part = useDemoStore((s) => s.part);
  const depots = useDemoStore((s) => s.depots);
  const auditLogs = useDemoStore((s) => s.auditLogs);
  const tasks = useDemoStore((s) => s.tasks);
  const evaluation = useDemoStore((s) => s.evaluation);
  const lineageHighlighted = useDemoStore((s) => s.lineageHighlighted);
  const actionExecuted = useDemoStore((s) => s.actionExecuted);

  const toggleLineageHighlight = useDemoStore((s) => s.toggleLineageHighlight);
  const approveAndExecuteAction = useDemoStore(
    (s) => s.approveAndExecuteAction
  );
  const setMissionDeadline = useDemoStore((s) => s.setMissionDeadline);
  const setDepRmtReplenishment = useDemoStore((s) => s.setDepRmtReplenishment);

  const candidate = evaluation.recommendedCandidate;

  const handleApproveAndDownload = async () => {
    approveAndExecuteAction();
    const stateAfter = useDemoStore.getState();
    await downloadWorkOrderExcel({
      mission: stateAfter.mission,
      asset: stateAfter.asset,
      part: stateAfter.part,
      depots: stateAfter.depots,
      evaluation: stateAfter.evaluation,
      task: stateAfter.tasks[0],
      latestAudit: stateAfter.auditLogs[0],
    });
  };

  const handleRedownloadExcel = async () => {
    await downloadWorkOrderExcel({
      mission,
      asset,
      part,
      depots,
      evaluation,
      task: tasks[0],
      latestAudit: auditLogs[0],
    });
  };

  return (
    <section aria-labelledby="phase3-heading" className="space-y-4">
      <div>
        <h2 id="phase3-heading" className="text-base font-bold text-slate-100">
          Phase 3: 根拠の検証（リネージ）と人間承認による Action 実行・監査ログ
        </h2>
        <p className="text-xs text-slate-400">
          AIが提示した代替案の根拠パスをオントロジーマップ上で検証し、兵站担当官（Human-in-the-Loop）の承認ゲートを通じてのみ業務Actionを実行・記録します。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Map with Lineage Highlight */}
        <div className="xl:col-span-8">
          <OntologyGraph />
        </div>

        {/* Right: Action Proposal Card & Execution Status */}
        <div className="space-y-4 xl:col-span-4">
          {evaluation.hasCascadeRisk && candidate ? (
            <div className="rounded-xl border border-cyan-500/40 bg-[#0b1322] p-4 shadow-[0_0_24px_rgba(34,211,238,0.1)]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                  適合代替案 · ハーネス検証済
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  ID: LIN-MSN01-PRT01-TRN02
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-100">
                {candidate.label}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                本土補給拠点(DEP-MAIN)の在庫5個から1個を遠隔前方拠点(DEP-RMT)へ緊急融通し、代替予備便(TRN-02 / 所要{candidate.arrivalHours}h)で任務期限({mission.deadlineHours}h)内に整備を完了させます。
              </p>

              <ul className="mt-3 space-y-1 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-[11px] text-slate-300">
                {candidate.reasons.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>

              {/* Action Buttons */}
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => toggleLineageHighlight()}
                  aria-pressed={lineageHighlighted}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-bold transition-all ${
                    lineageHighlighted
                      ? "border-amber-400 bg-amber-500/20 text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.25)]"
                      : "border-sky-400/60 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25"
                  }`}
                >
                  <GitFork className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {lineageHighlighted
                      ? "根拠パス強調中（再押下で解除）"
                      : "根拠パスをマップで検証"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleApproveAndDownload()}
                  disabled={actionExecuted}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-bold transition-all ${
                    actionExecuted
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200 cursor-default"
                      : "border-emerald-400/70 bg-emerald-500/25 text-emerald-50 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:bg-emerald-500/35"
                  }`}
                >
                  {actionExecuted ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>承認ゲート通過・業務Action実行完了</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>承認して業務Actionを実行</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/40 bg-[#0b1322] p-4">
              <div className="flex items-start gap-2.5">
                {evaluation.hasCascadeRisk ? (
                  <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    {evaluation.hasCascadeRisk
                      ? "ハーネス承認ゲート：実行可能な代替案がありません"
                      : "緊急手配は不要（部品充足済み）"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">
                    {evaluation.hasCascadeRisk
                      ? `現在の任務期限(${mission.deadlineHours}h)では利用可能な全輸送便が不適合のため、ハーネスが誤発注をブロックしています。`
                      : "DEP-RMT の補充予定が任務期限内に収まっているため、緊急融通アクションは不要です。"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {mission.deadlineHours < 48 && (
                      <button
                        type="button"
                        onClick={() => setMissionDeadline(72)}
                        className="rounded border border-cyan-400/60 bg-cyan-500/20 px-2.5 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                      >
                        任務期限を 72h に戻して検証
                      </button>
                    )}
                    {!evaluation.hasCascadeRisk && (
                      <button
                        type="button"
                        onClick={() => setDepRmtReplenishment(96)}
                        className="rounded border border-rose-400/60 bg-rose-500/20 px-2.5 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-500/30"
                      >
                        補充予定を 96h に戻してリスク再再現
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Live Ontology State & Created Task */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1322] p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <ClipboardCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-100">
                オントロジーDB現在状態 &amp; 起票タスク
              </h3>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-400">Asset: {asset.id}</span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold border ${
                    asset.status === "代替手配中"
                      ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                      : "border-slate-600 bg-slate-800 text-slate-300"
                  }`}
                >
                  ステータス: {asset.status}
                </span>
              </div>
              <div className="mt-1 font-semibold text-slate-200">{asset.name}</div>
            </div>

            {tasks.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-800 p-3 text-xs text-slate-500">
                <AlertTriangle className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                <span>
                  未承認のため業務タスクは起票されていません。「承認して業務Actionを実行」を押下してください。
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-lg border border-cyan-500/50 bg-cyan-950/35 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-cyan-200">
                        {task.id}
                      </span>
                      <span className="rounded bg-cyan-500/25 px-2 py-0.5 text-[10px] font-bold text-cyan-100 border border-cyan-400/40">
                        {task.status}
                      </span>
                    </div>
                    <div className="mt-1 font-bold text-slate-100">
                      {task.title}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-300">
                      {task.fromDepotId} → {task.toDepotId} / {task.transportId} / {task.partId} × {task.qty}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRedownloadExcel()}
                      className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-100 transition-colors hover:bg-emerald-500/25"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>指示書Excel（.xlsx）を再度開く</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
