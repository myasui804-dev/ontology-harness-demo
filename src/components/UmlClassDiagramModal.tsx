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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uml-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white text-slate-900 shadow-2xl">
        {/* Modal Header (Light Clean Theme) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-300 bg-sky-100 text-sky-700">
              <GitBranch className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="uml-modal-title"
                className="text-sm font-bold text-slate-900 sm:text-base"
              >
                オントロジー UMLクラス図 ＆ データ注入前後比較
              </h3>
              <p className="text-[11px] text-slate-600">
                エンティティの型定義・関係性（多重度）・決定論的計算メソッドの構造可視化
              </p>
            </div>
          </div>

          {/* Toggle Switch: Before vs After Ingestion */}
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("before")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                  !isAfter
                    ? "border border-amber-400 bg-white text-amber-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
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
                    ? "border border-sky-500 bg-white text-sky-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                <span>データ注入後（実データ結合）</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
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
              ? "border-sky-200 bg-sky-50 text-sky-950"
              : "border-amber-200 bg-amber-50 text-amber-950"
          }`}
        >
          {isAfter ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600" />
              <span>
                <strong>【データ注入後】</strong>{" "}
                CSV台帳と現場日報の値が各クラスの属性にバインドされ、安全輸送規定（+24h）と夜間制限（+18h）のメソッド計算が実行された状態です。
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>【データ注入前】</strong>{" "}
                データ投入前の「器（スキーマ・型・計算ルール）」の定義です。業務ルールがメソッドとして固定されているため、後からAIが勝手な解釈を行えません。
              </span>
            </div>
          )}
          {isAfter && !ingested && (
            <span className="rounded border border-amber-400 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
              ※プレビュー表示（Phase 0の注入ボタン押下で確定）
            </span>
          )}
        </div>

        {/* UML Diagram Canvas (White Grid Background) */}
        <div
          className="flex-1 space-y-6 overflow-y-auto bg-slate-50 p-5"
          style={{
            backgroundImage:
              "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        >
          {/* Top Row: Mission -> Asset -> Part */}
          <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-11">
            {/* Class 1: Mission */}
            <div
              className={`flex flex-col overflow-hidden rounded-xl border-2 bg-white shadow-sm lg:col-span-3 ${
                isAfter ? "border-rose-400" : "border-slate-300"
              }`}
            >
              <div className="border-b border-slate-200 bg-slate-100 px-3.5 py-2">
                <div className="font-mono text-[10px] font-semibold text-slate-500">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    Mission
                  </span>
                  {isAfter && (
                    <span className="rounded border border-rose-300 bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-800">
                      {mission.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b border-slate-200 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ id: String</span>
                  <span className="font-semibold text-slate-900">
                    {isAfter ? `"${mission.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ deadlineHours: Number</span>
                  <span
                    className={
                      isAfter
                        ? "rounded bg-amber-100 px-1.5 font-bold text-amber-900"
                        : "text-slate-400"
                    }
                  >
                    {isAfter ? `${mission.deadlineHours}h` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ reqAvailPct: Number</span>
                  <span className="font-semibold text-slate-900">
                    {isAfter ? `${mission.requiredAvailability}%` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50/90 p-2.5 font-mono text-[10.5px] font-semibold text-emerald-900">
                + checkDeadline(arrival): Boolean
              </div>
            </div>

            {/* Relation 1 -> 1..* */}
            <div className="flex flex-col items-center justify-center py-1 text-center lg:col-span-1">
              <span className="font-mono text-[10px] font-bold text-slate-700">
                1 ── 1..*
              </span>
              <ArrowRight className="my-1 h-5 w-5 rotate-90 text-sky-600 lg:rotate-0" />
              <span className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[9.5px] font-bold text-slate-700 shadow-xs">
                割当装備
              </span>
            </div>

            {/* Class 2: Asset */}
            <div
              className={`flex flex-col overflow-hidden rounded-xl border-2 bg-white shadow-sm lg:col-span-3 ${
                isAfter && evaluation.hasCascadeRisk
                  ? "border-rose-400"
                  : "border-slate-300"
              }`}
            >
              <div className="border-b border-slate-200 bg-slate-100 px-3.5 py-2">
                <div className="font-mono text-[10px] font-semibold text-slate-500">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    Asset
                  </span>
                  {isAfter && (
                    <span className="rounded border border-sky-300 bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-800">
                      {asset.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b border-slate-200 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ id: String</span>
                  <span className="font-semibold text-slate-900">
                    {isAfter ? `"${asset.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ availability: Number</span>
                  <span
                    className={
                      isAfter
                        ? "rounded bg-rose-100 px-1.5 font-bold text-rose-800"
                        : "text-slate-400"
                    }
                  >
                    {isAfter
                      ? `${asset.availability}% → ${evaluation.projectedAvailability}%`
                      : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ status: String</span>
                  <span className="font-semibold text-slate-900">
                    {isAfter ? `"${asset.status}"` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50/90 p-2.5 font-mono text-[10.5px] font-semibold text-emerald-900">
                + predictAvailability(shortage): %
              </div>
            </div>

            {/* Relation 1 -> 1..* */}
            <div className="flex flex-col items-center justify-center py-1 text-center lg:col-span-1">
              <span className="font-mono text-[10px] font-bold text-slate-700">
                1 ── 1..*
              </span>
              <ArrowRight className="my-1 h-5 w-5 rotate-90 text-sky-600 lg:rotate-0" />
              <span className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[9.5px] font-bold text-slate-700 shadow-xs">
                整備交換
              </span>
            </div>

            {/* Class 3: Part */}
            <div
              className={`flex flex-col overflow-hidden rounded-xl border-2 bg-white shadow-sm lg:col-span-3 ${
                isAfter ? "border-amber-400" : "border-slate-300"
              }`}
            >
              <div className="border-b border-slate-200 bg-slate-100 px-3.5 py-2">
                <div className="font-mono text-[10px] font-semibold text-slate-500">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    Part
                  </span>
                  {isAfter && (
                    <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                      {part.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b border-slate-200 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ id: String</span>
                  <span className="font-semibold text-slate-900">
                    {isAfter ? `"${part.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ requiredQty: Number</span>
                  <span className="font-semibold text-slate-900">
                    {isAfter ? `${part.requiredQty}個` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">+ hazardClass: String</span>
                  <span
                    className={
                      isAfter
                        ? "rounded bg-amber-100 px-1.5 font-bold text-amber-900"
                        : "text-slate-400"
                    }
                  >
                    {isAfter ? `"Class-1.4S"` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50/90 p-2.5 font-mono text-[10.5px] font-semibold text-emerald-900">
                + requiresContainer(trn): +24h/0h
              </div>
            </div>
          </div>

          {/* Middle Connector Banner */}
          <div className="flex items-center justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-4 py-1.5 font-mono text-[11px] font-bold text-slate-700 shadow-xs">
              <span>Part (1..*) ── 在庫引当・不足判定 ──&gt; Depot (1..*)</span>
              <span className="text-slate-300">|</span>
              <span>Depot (1) ── 緊急融通・輸送規定検証 ──&gt; Transport (1..*)</span>
            </div>
          </div>

          {/* Bottom Row: Depot & Transport */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Class 4: Depot */}
            <div
              className={`flex flex-col overflow-hidden rounded-xl border-2 bg-white shadow-sm ${
                isAfter ? "border-sky-400" : "border-slate-300"
              }`}
            >
              <div className="border-b border-slate-200 bg-slate-100 px-4 py-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="mr-2 font-mono text-[10px] font-semibold text-slate-500">
                      &lt;&lt;Entity&gt;&gt;
                    </span>
                    <span className="font-mono text-sm font-extrabold text-slate-900">
                      Depot（補給拠点）
                    </span>
                  </div>
                  {isAfter && (
                    <span className="rounded border border-rose-300 bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-800">
                      不足数: {evaluation.shortageQty}個
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2.5 border-b border-slate-200 p-3.5 font-mono text-[11px] sm:grid-cols-2">
                <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-700">
                  <div>+ id: String</div>
                  <div>+ stockQty: Number</div>
                  <div>+ nextReplenish: Number</div>
                  <div>+ nightRestriction: Boolean</div>
                </div>
                <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  {isAfter ? (
                    <>
                      <div className="font-bold text-rose-700">
                        [DEP-RMT] 在庫:{depRmt.prt01Stock} / 補充:
                        {depRmt.nextReplenishmentHours}h後
                      </div>
                      <div className="font-semibold text-amber-800">
                        夜間着陸制限: true (+18h待機)
                      </div>
                      <div className="border-t border-slate-200 pt-1 font-bold text-emerald-700">
                        [DEP-MAIN] 本土在庫: {depMain.prt01Stock}個 (融通可)
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-slate-400">instance[0]: null (未注入)</div>
                      <div className="text-slate-400">instance[1]: null (未注入)</div>
                    </>
                  )}
                </div>
              </div>
              <div className="bg-emerald-50/90 px-4 py-2.5 font-mono text-[11px] font-semibold text-emerald-900">
                + calcEffectiveStock(deadlineHours): Number（期限内補充のみ合算）
              </div>
            </div>

            {/* Class 5: Transport */}
            <div
              className={`flex flex-col overflow-hidden rounded-xl border-2 bg-white shadow-sm ${
                isAfter ? "border-emerald-500" : "border-slate-300"
              }`}
            >
              <div className="border-b border-slate-200 bg-slate-100 px-4 py-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="mr-2 font-mono text-[10px] font-semibold text-slate-500">
                      &lt;&lt;Entity&gt;&gt;
                    </span>
                    <span className="font-mono text-sm font-extrabold text-slate-900">
                      Transport（輸送手段）
                    </span>
                  </div>
                  {isAfter && (
                    <span className="rounded border border-emerald-400 bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                      決定論ルール判定済
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2.5 border-b border-slate-200 p-3.5 font-mono text-[11px] sm:grid-cols-2">
                <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-700">
                  <div>+ id: String</div>
                  <div>+ baseEtaHours: Number</div>
                  <div>+ isMilitaryDedicated: Boolean</div>
                  <div>+ nightLandingCapable: Boolean</div>
                </div>
                <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  {isAfter ? (
                    <>
                      <div className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-800">
                        <strong>[{trn01.id}]</strong> 36h+24h+18h ={" "}
                        <strong>{trn01.durationHours}h</strong> (除外)
                      </div>
                      <div className="rounded border-t border-slate-200 bg-emerald-50 px-1.5 py-1 text-emerald-800">
                        <strong>[{trn02.id}]</strong> 48h+0h+0h ={" "}
                        <strong>{trn02.durationHours}h</strong> (適合)
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-slate-400">instance[0]: null (未注入)</div>
                      <div className="text-slate-400">instance[1]: null (未注入)</div>
                    </>
                  )}
                </div>
              </div>
              <div className="bg-emerald-50/90 px-4 py-2.5 font-mono text-[11px] font-semibold text-emerald-900">
                + calcEffectiveArrival(part, depot): baseEta + container + nightDelay
              </div>
            </div>
          </div>

          {/* Bottom Explanation */}
          <div className="rounded-xl border border-slate-300 bg-white p-3.5 text-xs text-slate-800 shadow-xs">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <p className="leading-relaxed">
                <strong>単なるグラフDBとの違い：</strong>{" "}
                グラフDBはノードと線の「つながり」を保持するだけですが、オントロジーでは各クラスに
                <strong>
                  業務ルール（安全輸送規定によるコンテナ換装+24hや夜間着陸制限+18hの計算メソッド）
                </strong>
                が組み込まれています。そのため「データ注入後」に切り替えた瞬間に、単体では運行可能に見える{" "}
                <code className="rounded bg-rose-100 px-1 font-bold text-rose-800">
                  TRN-01
                </code>{" "}
                が実効78hとして自動除外されます。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
