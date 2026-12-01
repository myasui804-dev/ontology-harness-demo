"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Database,
  GitBranch,
  Layers,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  Asset,
  Depot,
  DeterministicEvaluation,
  Mission,
  Part,
  Transport,
} from "@/lib/ontology";

interface UmlClassDiagramModalProps {
  open: boolean;
  onClose: () => void;
  ingested: boolean;
  mission: Mission;
  asset: Asset;
  part: Part;
  depots: Depot[];
  transports: Transport[];
  evaluation: DeterministicEvaluation;
}

export function UmlClassDiagramModal({
  open,
  onClose,
  ingested,
  mission,
  asset,
  part,
  depots,
  transports,
  evaluation,
}: UmlClassDiagramModalProps) {
  const [viewMode, setViewMode] = useState<"before" | "after">(
    ingested ? "after" : "before"
  );

  useEffect(() => {
    setViewMode(ingested ? "after" : "before");
  }, [ingested, open]);

  if (!open) return null;

  const isAfter = viewMode === "after";
  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const depMain = depots.find((d) => d.id === "DEP-MAIN") ?? depots[1];
  const trn01 = transports.find((t) => t.id === "TRN-01") ?? transports[0];
  const trn02 = transports.find((t) => t.id === "TRN-02") ?? transports[1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uml-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#080f1d] shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0b1426] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
              <GitBranch className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="uml-modal-title"
                className="text-sm font-bold text-slate-100 sm:text-base"
              >
                オントロジー UMLクラス図 ＆ データ注入前後比較
              </h3>
              <p className="text-[11px] text-slate-400">
                エンティティの型定義・関係性（多重度）・決定論的計算メソッドの構造可視化
              </p>
            </div>
          </div>

          {/* Toggle Switch: Before vs After Ingestion */}
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setViewMode("before")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                  !isAfter
                    ? "bg-amber-500/20 text-amber-200 border border-amber-400/50"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>データ注入前（クラス設計）</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("after")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                  isAfter
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                <span>データ注入後（実データ結合）</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              aria-label="閉じる"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Status Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5 text-xs ${
            isAfter
              ? "border-cyan-500/30 bg-cyan-950/30 text-cyan-200"
              : "border-amber-500/30 bg-amber-950/30 text-amber-200"
          }`}
        >
          {isAfter ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
              <span>
                <strong>【データ注入後】</strong>{" "}
                CSV台帳と現場日報の値が各クラスの属性にバインドされ、安全輸送規定（+24h）と夜間制限（+18h）のメソッド計算が実行された状態です。
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>【データ注入前】</strong>{" "}
                データ投入前の「器（スキーマ・型・計算ルール）」の定義です。業務ルールがメソッドとして固定されているため、後からAIが勝手な解釈を行えません。
              </span>
            </div>
          )}
          {isAfter && !ingested && (
            <span className="rounded border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-200">
              ※プレビュー表示（Phase 0の注入ボタン押下で確定）
            </span>
          )}
        </div>

        {/* UML Diagram Canvas */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Top Row: Mission -> Asset -> Part */}
          <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-11">
            {/* Class 1: Mission */}
            <div
              className={`flex flex-col rounded-xl border bg-[#0c1629] shadow-md lg:col-span-3 ${
                isAfter ? "border-rose-500/50" : "border-slate-700"
              }`}
            >
              <div className="border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
                <div className="text-[10px] font-mono text-slate-400">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    Mission
                  </span>
                  {isAfter && (
                    <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-200">
                      {mission.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b border-slate-800 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ id: String</span>
                  <span className="text-slate-200">
                    {isAfter ? `"${mission.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ deadlineHours: Number</span>
                  <span
                    className={
                      isAfter ? "font-bold text-amber-300" : "text-slate-500"
                    }
                  >
                    {isAfter ? `${mission.deadlineHours}h` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ reqAvailPct: Number</span>
                  <span className="text-slate-200">
                    {isAfter ? `${mission.requiredAvailability}%` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-slate-950/60 p-2.5 font-mono text-[10.5px] text-emerald-300">
                + checkDeadline(arrival): Boolean
              </div>
            </div>

            {/* Relation 1 -> 1..* */}
            <div className="flex flex-col items-center justify-center py-1 text-center lg:col-span-1">
              <span className="font-mono text-[10px] text-slate-400">
                1 ── 1..*
              </span>
              <ArrowRight className="my-1 h-5 w-5 rotate-90 text-cyan-400 lg:rotate-0" />
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9.5px] text-slate-300">
                割当装備
              </span>
            </div>

            {/* Class 2: Asset */}
            <div
              className={`flex flex-col rounded-xl border bg-[#0c1629] shadow-md lg:col-span-3 ${
                isAfter && evaluation.hasCascadeRisk
                  ? "border-rose-500/50"
                  : "border-slate-700"
              }`}
            >
              <div className="border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
                <div className="text-[10px] font-mono text-slate-400">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    Asset
                  </span>
                  {isAfter && (
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
                      {asset.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b border-slate-800 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ id: String</span>
                  <span className="text-slate-200">
                    {isAfter ? `"${asset.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ availability: Number</span>
                  <span
                    className={
                      isAfter ? "font-bold text-rose-300" : "text-slate-500"
                    }
                  >
                    {isAfter
                      ? `${asset.availability}% → ${evaluation.projectedAvailability}%`
                      : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ status: String</span>
                  <span className="text-slate-200">
                    {isAfter ? `"${asset.status}"` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-slate-950/60 p-2.5 font-mono text-[10.5px] text-emerald-300">
                + predictAvailability(shortage): %
              </div>
            </div>

            {/* Relation 1 -> 1..* */}
            <div className="flex flex-col items-center justify-center py-1 text-center lg:col-span-1">
              <span className="font-mono text-[10px] text-slate-400">
                1 ── 1..*
              </span>
              <ArrowRight className="my-1 h-5 w-5 rotate-90 text-cyan-400 lg:rotate-0" />
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9.5px] text-slate-300">
                整備交換
              </span>
            </div>

            {/* Class 3: Part */}
            <div
              className={`flex flex-col rounded-xl border bg-[#0c1629] shadow-md lg:col-span-3 ${
                isAfter ? "border-amber-500/50" : "border-slate-700"
              }`}
            >
              <div className="border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
                <div className="text-[10px] font-mono text-slate-400">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    Part
                  </span>
                  {isAfter && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                      {part.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b border-slate-800 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ id: String</span>
                  <span className="text-slate-200">
                    {isAfter ? `"${part.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ requiredQty: Number</span>
                  <span className="text-slate-200">
                    {isAfter ? `${part.requiredQty}個` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">+ hazardClass: String</span>
                  <span
                    className={
                      isAfter ? "font-bold text-amber-300" : "text-slate-500"
                    }
                  >
                    {isAfter ? `"Class-1.4S"` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-slate-950/60 p-2.5 font-mono text-[10.5px] text-emerald-300">
                + requiresContainer(trn): +24h/0h
              </div>
            </div>
          </div>

          {/* Middle Connector Banner */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-1.5 font-mono text-[11px] text-slate-300">
              <span>Part (1..*) ── 在庫引当・不足判定 ──&gt; Depot (1..*)</span>
              <span className="text-slate-600">|</span>
              <span>Depot (1) ── 緊急融通・輸送規定検証 ──&gt; Transport (1..*)</span>
            </div>
          </div>

          {/* Bottom Row: Depot & Transport */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Class 4: Depot */}
            <div
              className={`flex flex-col rounded-xl border bg-[#0c1629] shadow-md ${
                isAfter ? "border-cyan-500/40" : "border-slate-700"
              }`}
            >
              <div className="border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 mr-2">
                      &lt;&lt;Entity&gt;&gt;
                    </span>
                    <span className="font-mono text-sm font-bold text-cyan-300">
                      Depot（補給拠点）
                    </span>
                  </div>
                  {isAfter && (
                    <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] text-rose-200">
                      不足数: {evaluation.shortageQty}個
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 border-b border-slate-800 p-3.5 font-mono text-[11px] sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
                  <div className="text-slate-400">+ id: String</div>
                  <div className="text-slate-400">+ stockQty: Number</div>
                  <div className="text-slate-400">+ nextReplenish: Number</div>
                  <div className="text-slate-400">+ nightRestriction: Boolean</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
                  {isAfter ? (
                    <>
                      <div className="text-rose-300 font-bold">
                        [DEP-RMT] 在庫:{depRmt.prt01Stock} / 補充:{depRmt.nextReplenishmentHours}h後
                      </div>
                      <div className="text-amber-300">
                        夜間着陸制限: true (+18h待機)
                      </div>
                      <div className="text-emerald-300 pt-1 border-t border-slate-800">
                        [DEP-MAIN] 本土在庫: {depMain.prt01Stock}個 (融通可)
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-slate-500">instance[0]: null (未注入)</div>
                      <div className="text-slate-500">instance[1]: null (未注入)</div>
                    </>
                  )}
                </div>
              </div>
              <div className="bg-slate-950/60 px-4 py-2.5 font-mono text-[11px] text-emerald-300">
                + calcEffectiveStock(deadlineHours): Number（期限内補充のみ合算）
              </div>
            </div>

            {/* Class 5: Transport */}
            <div
              className={`flex flex-col rounded-xl border bg-[#0c1629] shadow-md ${
                isAfter ? "border-emerald-500/40" : "border-slate-700"
              }`}
            >
              <div className="border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 mr-2">
                      &lt;&lt;Entity&gt;&gt;
                    </span>
                    <span className="font-mono text-sm font-bold text-cyan-300">
                      Transport（輸送手段）
                    </span>
                  </div>
                  {isAfter && (
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                      決定論ルール判定済
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 border-b border-slate-800 p-3.5 font-mono text-[11px] sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
                  <div className="text-slate-400">+ id: String</div>
                  <div className="text-slate-400">+ baseEtaHours: Number</div>
                  <div className="text-slate-400">+ isMilitaryDedicated: Boolean</div>
                  <div className="text-slate-400">+ nightLandingCapable: Boolean</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
                  {isAfter ? (
                    <>
                      <div className="text-rose-300">
                        <strong>[{trn01.id}]</strong> 36h+24h+18h ={" "}
                        <strong>{trn01.durationHours}h</strong> (除外)
                      </div>
                      <div className="text-emerald-300 pt-1 border-t border-slate-800">
                        <strong>[{trn02.id}]</strong> 48h+0h+0h ={" "}
                        <strong>{trn02.durationHours}h</strong> (適合)
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-slate-500">instance[0]: null (未注入)</div>
                      <div className="text-slate-500">instance[1]: null (未注入)</div>
                    </>
                  )}
                </div>
              </div>
              <div className="bg-slate-950/60 px-4 py-2.5 font-mono text-[11px] text-emerald-300">
                + calcEffectiveArrival(part, depot): baseEta + container + nightDelay
              </div>
            </div>
          </div>

          {/* Bottom Explanation */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <p className="leading-relaxed">
                <strong>単なるグラフDBとの違い：</strong>{" "}
                グラフDBはノードと線の「つながり」を保持するだけですが、オントロジーでは各クラスに<strong>業務ルール（安全輸送規定によるコンテナ換装+24hや夜間着陸制限+18hの計算メソッド）</strong>が組み込まれています。そのため「データ注入後」に切り替えた瞬間に、単体では運行可能に見える{" "}
                <code className="text-rose-300">TRN-01</code> が実効78hとして自動除外されます。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
