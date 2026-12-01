"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpLeft,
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
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-slate-400 bg-white text-slate-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-300 bg-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-sky-400 bg-sky-100 text-sky-800">
              <GitBranch className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h3
                id="uml-modal-title"
                className="text-sm font-bold text-slate-900 sm:text-base"
              >
                オントロジー UMLクラス図 ＆ データ注入前後比較
              </h3>
              <p className="text-[11px] text-slate-600">
                エンティティの型定義・関連（Association）・依存（Dependency）・決定論メソッドの構造可視化
              </p>
            </div>
          </div>

          {/* Toggle Switch: Before vs After Ingestion */}
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border-2 border-slate-300 bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("before")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                  !isAfter
                    ? "border-2 border-amber-500 bg-white text-amber-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>データ注入前（クラス設計）</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("after")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                  isAfter
                    ? "border-2 border-sky-600 bg-white text-sky-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Database className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>データ注入後（実データ結合）</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-2 border-slate-300 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-200 hover:text-slate-950"
              aria-label="閉じる"
            >
              <X className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Status Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b-2 px-5 py-2.5 text-xs ${
            isAfter
              ? "border-sky-300 bg-sky-50 text-sky-950"
              : "border-amber-300 bg-amber-50 text-amber-950"
          }`}
        >
          {isAfter ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-700" strokeWidth={2.5} />
              <span>
                <strong>【データ注入後】</strong>{" "}
                CSV台帳と現場日報の値が各クラスの属性にバインドされ、安全輸送規定（+24h）と夜間制限（+18h）のメソッド計算が実行された状態です。
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 shrink-0 text-amber-700" strokeWidth={2.5} />
              <span>
                <strong>【データ注入前】</strong>{" "}
                データ投入前の「器（スキーマ・型・計算ルール）」の定義です。業務ルールがメソッドとして固定されているため、後からAIが勝手な解釈を行えません。
              </span>
            </div>
          )}
          {isAfter && !ingested && (
            <span className="rounded border-2 border-amber-500 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-950">
              ※プレビュー表示（Phase 0の注入ボタン押下で確定）
            </span>
          )}
        </div>

        {/* UML Diagram Canvas (Standard UML Grid Layout) */}
        <div
          className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-5"
          style={{
            backgroundImage:
              "radial-gradient(#cbd5e1 1.2px, transparent 1.2px)",
            backgroundSize: "16px 16px",
          }}
        >
          {/* Row 1: Mission ---> Asset ---> Part */}
          <div className="grid grid-cols-1 items-stretch gap-1 lg:grid-cols-11">
            {/* Class 1: Mission */}
            <div
              className={`flex flex-col overflow-hidden rounded-lg border-[2.5px] bg-white shadow-md lg:col-span-3 ${
                isAfter ? "border-rose-500" : "border-slate-700"
              }`}
            >
              <div className="border-b-2 border-slate-400 bg-slate-100 px-3.5 py-2 text-center">
                <div className="font-mono text-[10px] font-bold text-slate-600">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-slate-950">
                    Mission
                  </span>
                  {isAfter && (
                    <span className="rounded border border-rose-400 bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-900">
                      {mission.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b-2 border-slate-400 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- id: String</span>
                  <span className="font-bold text-slate-950">
                    {isAfter ? `"${mission.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- deadlineHours: Number</span>
                  <span
                    className={
                      isAfter
                        ? "rounded bg-amber-200/80 px-1.5 font-extrabold text-amber-950"
                        : "text-slate-400"
                    }
                  >
                    {isAfter ? `${mission.deadlineHours}h` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- reqAvailPct: Number</span>
                  <span className="font-bold text-slate-950">
                    {isAfter ? `${mission.requiredAvailability}%` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50 p-2.5 font-mono text-[10.5px] font-bold text-emerald-950">
                + checkDeadline(arrival): Boolean
              </div>
            </div>

            {/* UML Association 1: Mission -> Asset */}
            <div className="flex flex-col items-center justify-center py-2 text-center lg:col-span-1">
              <span className="text-[10.5px] font-extrabold text-slate-900">
                割当装備 ▶
              </span>
              <div className="my-1 flex w-full items-center justify-center">
                <div className="hidden h-[3px] flex-1 bg-slate-800 lg:block" />
                <ArrowRight
                  className="h-5 w-5 shrink-0 rotate-90 text-slate-800 lg:-ml-1.5 lg:rotate-0"
                  strokeWidth={3}
                />
              </div>
              <div className="flex w-full justify-between px-1 font-mono text-[10px] font-extrabold text-slate-700">
                <span>1</span>
                <span>1..*</span>
              </div>
            </div>

            {/* Class 2: Asset */}
            <div
              className={`flex flex-col overflow-hidden rounded-lg border-[2.5px] bg-white shadow-md lg:col-span-3 ${
                isAfter && evaluation.hasCascadeRisk
                  ? "border-rose-500"
                  : "border-slate-700"
              }`}
            >
              <div className="border-b-2 border-slate-400 bg-slate-100 px-3.5 py-2 text-center">
                <div className="font-mono text-[10px] font-bold text-slate-600">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-slate-950">
                    Asset
                  </span>
                  {isAfter && (
                    <span className="rounded border border-sky-400 bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-900">
                      {asset.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b-2 border-slate-400 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- id: String</span>
                  <span className="font-bold text-slate-950">
                    {isAfter ? `"${asset.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- availability: Number</span>
                  <span
                    className={
                      isAfter
                        ? "rounded bg-rose-100 px-1.5 font-extrabold text-rose-900"
                        : "text-slate-400"
                    }
                  >
                    {isAfter
                      ? `${asset.availability}% → ${evaluation.projectedAvailability}%`
                      : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- status: String</span>
                  <span className="font-bold text-slate-950">
                    {isAfter ? `"${asset.status}"` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50 p-2.5 font-mono text-[10.5px] font-bold text-emerald-950">
                + predictAvailability(shortage): %
              </div>
            </div>

            {/* UML Association 2: Asset -> Part */}
            <div className="flex flex-col items-center justify-center py-2 text-center lg:col-span-1">
              <span className="text-[10.5px] font-extrabold text-slate-900">
                整備交換 ▶
              </span>
              <div className="my-1 flex w-full items-center justify-center">
                <div className="hidden h-[3px] flex-1 bg-slate-800 lg:block" />
                <ArrowRight
                  className="h-5 w-5 shrink-0 rotate-90 text-slate-800 lg:-ml-1.5 lg:rotate-0"
                  strokeWidth={3}
                />
              </div>
              <div className="flex w-full justify-between px-1 font-mono text-[10px] font-extrabold text-slate-700">
                <span>1</span>
                <span>1..*</span>
              </div>
            </div>

            {/* Class 3: Part */}
            <div
              className={`flex flex-col overflow-hidden rounded-lg border-[2.5px] bg-white shadow-md lg:col-span-3 ${
                isAfter ? "border-amber-500" : "border-slate-700"
              }`}
            >
              <div className="border-b-2 border-slate-400 bg-slate-100 px-3.5 py-2 text-center">
                <div className="font-mono text-[10px] font-bold text-slate-600">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-slate-950">
                    Part
                  </span>
                  {isAfter && (
                    <span className="rounded border border-amber-400 bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-950">
                      {part.id}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-1.5 border-b-2 border-slate-400 p-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- id: String</span>
                  <span className="font-bold text-slate-950">
                    {isAfter ? `"${part.id}"` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- requiredQty: Number</span>
                  <span className="font-bold text-slate-950">
                    {isAfter ? `${part.requiredQty}個` : "null"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-700">- hazardClass: String</span>
                  <span
                    className={
                      isAfter
                        ? "rounded bg-amber-200/80 px-1.5 font-extrabold text-amber-950"
                        : "text-slate-400"
                    }
                  >
                    {isAfter ? `"Class-1.4S"` : "null"}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50 p-2.5 font-mono text-[10.5px] font-bold text-emerald-950">
                + requiresContainer(trn): +24h/0h
              </div>
            </div>
          </div>

          {/* Row 2: Direct Vertical UML Associations (Part -> Depot, and Transport ..> Part Dependency) */}
          <div className="grid grid-cols-1 gap-4 py-1 lg:grid-cols-11">
            {/* Left spacer aligned under Mission & Asset */}
            <div className="hidden lg:col-span-4 lg:flex lg:items-center lg:justify-end lg:pr-4">
              <div className="flex items-center gap-2 rounded border border-dashed border-amber-600 bg-amber-50/90 px-3 py-1 font-mono text-[10.5px] font-bold text-amber-950">
                <ArrowUpLeft className="h-4 w-4 text-amber-700" strokeWidth={2.5} />
                <span>&lt;&lt;use&gt;&gt; Transport は Part の危険物等級を参照 (+24h計算)</span>
              </div>
            </div>

            {/* Center-Left Vertical Association: Depot <--- Part */}
            <div className="flex flex-col items-center justify-center lg:col-span-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] font-extrabold text-slate-800">
                  1..*
                </span>
                <div className="flex flex-col items-center">
                  <div className="h-6 w-[3px] bg-slate-800" />
                  <ArrowDown className="-mt-1.5 h-5 w-5 text-slate-800" strokeWidth={3} />
                </div>
                <span className="text-[11px] font-extrabold text-slate-900">
                  ▼ 在庫引当・不足判定
                </span>
                <span className="font-mono text-[11px] font-extrabold text-slate-800">
                  1..*
                </span>
              </div>
            </div>

            {/* Right Vertical Dashed Dependency: Transport ..> Part */}
            <div className="flex flex-col items-center justify-center lg:col-span-4">
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center">
                  <ArrowUpLeft className="-mb-1 h-5 w-5 rotate-45 text-amber-700" strokeWidth={3} />
                  <div className="h-6 w-[3px] border-l-[3px] border-dashed border-amber-700" />
                </div>
                <span className="font-mono text-[10.5px] font-extrabold text-amber-900">
                  &lt;&lt;dependency&gt;&gt; 安全輸送規定参照
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Depot ---> Transport */}
          <div className="grid grid-cols-1 items-stretch gap-1 lg:grid-cols-11">
            {/* Class 4: Depot */}
            <div
              className={`flex flex-col overflow-hidden rounded-lg border-[2.5px] bg-white shadow-md lg:col-span-5 ${
                isAfter ? "border-sky-600" : "border-slate-700"
              }`}
            >
              <div className="border-b-2 border-slate-400 bg-slate-100 px-4 py-2 text-center">
                <div className="font-mono text-[10px] font-bold text-slate-600">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-slate-950">
                    Depot（補給拠点）
                  </span>
                  {isAfter && (
                    <span className="rounded border border-rose-400 bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-rose-900">
                      不足数: {evaluation.shortageQty}個
                    </span>
                  )}
                </div>
              </div>
              <div className="grid flex-1 grid-cols-1 gap-2.5 border-b-2 border-slate-400 p-3.5 font-mono text-[11px] sm:grid-cols-2">
                <div className="space-y-1 rounded border border-slate-300 bg-slate-50 p-2.5 font-medium text-slate-800">
                  <div>- id: String</div>
                  <div>- stockQty: Number</div>
                  <div>- nextReplenish: Number</div>
                  <div>- nightRestriction: Boolean</div>
                </div>
                <div className="space-y-1.5 rounded border border-slate-300 bg-slate-50 p-2.5">
                  {isAfter ? (
                    <>
                      <div className="font-extrabold text-rose-800">
                        [DEP-RMT] 在庫:{depRmt.prt01Stock} / 補充:
                        {depRmt.nextReplenishmentHours}h後
                      </div>
                      <div className="font-bold text-amber-900">
                        夜間着陸制限: true (+18h待機)
                      </div>
                      <div className="border-t border-slate-300 pt-1 font-extrabold text-emerald-800">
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
              <div className="bg-emerald-50 px-4 py-2.5 font-mono text-[11px] font-bold text-emerald-950">
                + calcEffectiveStock(deadlineHours): Number（期限内補充のみ合算）
              </div>
            </div>

            {/* UML Association 3: Depot -> Transport */}
            <div className="flex flex-col items-center justify-center py-2 text-center lg:col-span-1">
              <span className="text-[10.5px] font-extrabold text-slate-900">
                緊急融通 ▶
              </span>
              <div className="my-1 flex w-full items-center justify-center">
                <div className="hidden h-[3px] flex-1 bg-slate-800 lg:block" />
                <ArrowRight
                  className="h-5 w-5 shrink-0 rotate-90 text-slate-800 lg:-ml-1.5 lg:rotate-0"
                  strokeWidth={3}
                />
              </div>
              <div className="flex w-full justify-between px-1 font-mono text-[10px] font-extrabold text-slate-700">
                <span>1..*</span>
                <span>1..*</span>
              </div>
            </div>

            {/* Class 5: Transport */}
            <div
              className={`flex flex-col overflow-hidden rounded-lg border-[2.5px] bg-white shadow-md lg:col-span-5 ${
                isAfter ? "border-emerald-600" : "border-slate-700"
              }`}
            >
              <div className="border-b-2 border-slate-400 bg-slate-100 px-4 py-2 text-center">
                <div className="font-mono text-[10px] font-bold text-slate-600">
                  &lt;&lt;Entity&gt;&gt;
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-slate-950">
                    Transport（輸送手段）
                  </span>
                  {isAfter && (
                    <span className="rounded border border-emerald-500 bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-emerald-950">
                      決定論ルール判定済
                    </span>
                  )}
                </div>
              </div>
              <div className="grid flex-1 grid-cols-1 gap-2.5 border-b-2 border-slate-400 p-3.5 font-mono text-[11px] sm:grid-cols-2">
                <div className="space-y-1 rounded border border-slate-300 bg-slate-50 p-2.5 font-medium text-slate-800">
                  <div>- id: String</div>
                  <div>- baseEtaHours: Number</div>
                  <div>- isMilitaryDedicated: Boolean</div>
                  <div>- nightLandingCapable: Boolean</div>
                </div>
                <div className="space-y-1.5 rounded border border-slate-300 bg-slate-50 p-2.5">
                  {isAfter ? (
                    <>
                      <div className="rounded border border-rose-300 bg-rose-50 px-1.5 py-0.5 font-bold text-rose-900">
                        <strong>[{trn01.id}]</strong> 36h+24h+18h ={" "}
                        <strong>{trn01.durationHours}h</strong> (除外)
                      </div>
                      <div className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-1 font-bold text-emerald-900">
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
              <div className="bg-emerald-50 px-4 py-2.5 font-mono text-[11px] font-bold text-emerald-950">
                + calcEffectiveArrival(part, depot): baseEta + container + nightDelay
              </div>
            </div>
          </div>

          {/* Bottom Explanation */}
          <div className="rounded-xl border-2 border-slate-300 bg-white p-3.5 text-xs text-slate-900 shadow-xs">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" strokeWidth={2.5} />
              <p className="leading-relaxed">
                <strong>単なるグラフDBとの違い：</strong>{" "}
                グラフDBはノードと線の「つながり」を保持するだけですが、オントロジーでは各クラスに
                <strong>
                  業務ルール（安全輸送規定によるコンテナ換装+24hや夜間着陸制限+18hの計算メソッド）
                </strong>
                が組み込まれています。そのため「データ注入後」に切り替えた瞬間に、単体では運行可能に見える{" "}
                <code className="rounded border border-rose-300 bg-rose-100 px-1 font-extrabold text-rose-900">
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
