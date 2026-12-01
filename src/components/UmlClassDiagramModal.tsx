"use client";

import React, { useEffect, useState } from "react";
import {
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
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-slate-400 bg-white text-slate-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-300 bg-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-sky-400 bg-sky-100 text-sky-800">
              <GitBranch className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h3
                id="uml-modal-title"
                className="text-sm font-bold text-slate-900 sm:text-base"
              >
                オントロジー UMLクラス図（正式UMLベクター図面）
              </h3>
              <p className="text-[11px] text-slate-600">
                クラス構造・関連（Association）・依存（Dependency）・決定論メソッドの全体図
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
          className={`flex flex-wrap items-center justify-between gap-2 border-b-2 px-5 py-2 text-xs ${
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
                CSV台帳と現場日報の値が各クラスの属性にバインドされ、安全輸送規定（+28h）と夜間制限（+18h）のメソッド計算が実行された状態です。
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
        </div>

        {/* Single Unified SVG UML Diagram (Zero HTML layout distortion) */}
        <div className="flex-1 overflow-auto bg-white p-4">
          <div className="mx-auto min-w-[920px] max-w-[1120px] rounded-xl border-2 border-slate-300 bg-slate-50/60 p-2 shadow-inner">
            <svg
              viewBox="0 0 1120 610"
              className="h-auto w-full select-none font-mono"
              role="img"
              aria-label="オントロジー UMLクラス図"
            >
              <defs>
                {/* Solid UML Association Arrowhead */}
                <marker
                  id="uml-arrow"
                  viewBox="0 0 12 12"
                  refX="10"
                  refY="6"
                  markerWidth="9"
                  markerHeight="9"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M 1 1.5 L 10.5 6 L 1 10.5"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </marker>

                {/* Dashed UML Dependency Arrowhead */}
                <marker
                  id="uml-dep-arrow"
                  viewBox="0 0 12 12"
                  refX="10"
                  refY="6"
                  markerWidth="9"
                  markerHeight="9"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M 1 1.5 L 10.5 6 L 1 10.5"
                    fill="none"
                    stroke="#b45309"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </marker>

                {/* Light Grid Pattern */}
                <pattern
                  id="uml-grid"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1" fill="#cbd5e1" />
                </pattern>
              </defs>

              {/* Background Grid */}
              <rect width="1120" height="610" fill="url(#uml-grid)" />

              {/* ============================================================
                  1. UML ASSOCIATION & DEPENDENCY LINES (DRAWN FIRST / CRISP)
                 ============================================================ */}

              {/* Line 1: Mission (x=290, y=130) ---> Asset (x=415, y=130) */}
              <line
                x1="290"
                y1="130"
                x2="412"
                y2="130"
                stroke="#0f172a"
                strokeWidth="3"
                markerEnd="url(#uml-arrow)"
              />
              <text x="300" y="120" fontSize="12" fontWeight="bold" fill="#0f172a">
                1
              </text>
              <text x="382" y="120" fontSize="12" fontWeight="bold" fill="#0f172a">
                1..*
              </text>
              <rect x="315" y="137" width="76" height="20" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="353" y="151" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                割当装備
              </text>

              {/* Line 2: Asset (x=685, y=130) ---> Part (x=810, y=130) */}
              <line
                x1="685"
                y1="130"
                x2="807"
                y2="130"
                stroke="#0f172a"
                strokeWidth="3"
                markerEnd="url(#uml-arrow)"
              />
              <text x="695" y="120" fontSize="12" fontWeight="bold" fill="#0f172a">
                1
              </text>
              <text x="777" y="120" fontSize="12" fontWeight="bold" fill="#0f172a">
                1..*
              </text>
              <rect x="710" y="137" width="76" height="20" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="748" y="151" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                整備交換
              </text>

              {/* Line 3: Part (x=880, y=240) ---> Depot (x=470, y=355) (Orthogonal Route) */}
              <polyline
                points="880,240 880,295 450,295 450,352"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinejoin="round"
                markerEnd="url(#uml-arrow)"
              />
              <text x="890" y="262" fontSize="12" fontWeight="bold" fill="#0f172a">
                1..*
              </text>
              <text x="460" y="344" fontSize="12" fontWeight="bold" fill="#0f172a">
                1..*
              </text>
              <rect x="585" y="283" width="146" height="22" rx="4" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <text x="658" y="298" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0369a1">
                在庫引当・不足判定
              </text>

              {/* Line 4: Depot (x=510, y=470) ---> Transport (x=660, y=470) */}
              <line
                x1="510"
                y1="470"
                x2="657"
                y2="470"
                stroke="#0f172a"
                strokeWidth="3"
                markerEnd="url(#uml-arrow)"
              />
              <text x="520" y="460" fontSize="12" fontWeight="bold" fill="#0f172a">
                1..*
              </text>
              <text x="628" y="460" fontSize="12" fontWeight="bold" fill="#0f172a">
                1..*
              </text>
              <rect x="543" y="478" width="84" height="20" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="585" y="492" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                緊急融通
              </text>

              {/* Line 5 (UML Dashed Dependency): Transport (x=965, y=355) ..> Part (x=965, y=243) */}
              <line
                x1="965"
                y1="355"
                x2="965"
                y2="244"
                stroke="#b45309"
                strokeWidth="2.8"
                strokeDasharray="7,5"
                markerEnd="url(#uml-dep-arrow)"
              />
              <rect x="885" y="312" width="195" height="22" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" />
              <text x="982" y="327" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#92400e">
                &lt;&lt;use&gt;&gt; 安全輸送規定(+28h)参照
              </text>

              {/* ============================================================
                  2. CLASS BOXES (TOP ROW: Mission, Asset, Part)
                 ============================================================ */}

              {/* CLASS 1: Mission (x=20, y=25, w=270, h=215) */}
              <g transform="translate(20, 25)">
                <rect
                  width="270"
                  height="215"
                  rx="8"
                  fill="#ffffff"
                  stroke={isAfter ? "#e11d48" : "#1e293b"}
                  strokeWidth="2.5"
                />
                <path d="M 1.5 8 Q 1.5 1.5 8 1.5 L 262 1.5 Q 268.5 1.5 268.5 8 L 268.5 48 L 1.5 48 Z" fill="#f1f5f9" />
                <line x1="0" y1="48" x2="270" y2="48" stroke="#475569" strokeWidth="2" />
                <text x="135" y="19" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#475569">
                  &lt;&lt;Entity&gt;&gt;
                </text>
                <text x="135" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  Mission {isAfter ? `(${mission.id})` : ""}
                </text>

                {/* Attributes */}
                <text x="12" y="72" fontSize="11.5" fill="#334155">- id: String</text>
                <text x="258" y="72" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#0f172a" : "#94a3b8"}>
                  {isAfter ? `"${mission.id}"` : "null"}
                </text>

                <text x="12" y="96" fontSize="11.5" fill="#334155">- deadlineHours: Number</text>
                <text x="258" y="96" fontSize="12" fontWeight="bold" textAnchor="end" fill={isAfter ? "#b45309" : "#94a3b8"}>
                  {isAfter ? `${mission.deadlineHours}h` : "null"}
                </text>

                <text x="12" y="120" fontSize="11.5" fill="#334155">- reqAvailPct: Number</text>
                <text x="258" y="120" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#0f172a" : "#94a3b8"}>
                  {isAfter ? `${mission.requiredAvailability}%` : "null"}
                </text>

                {/* Methods Compartment */}
                <line x1="0" y1="158" x2="270" y2="158" stroke="#475569" strokeWidth="2" />
                <rect x="1.5" y="159" width="267" height="54.5" rx="6" fill="#ecfdf5" />
                <text x="12" y="182" fontSize="11" fontWeight="bold" fill="#065f46">
                  + checkDeadline(arrival): Boolean
                </text>
                <text x="12" y="200" fontSize="10" fill="#047857">
                  {isAfter ? `判定基準: 到着 <= ${mission.deadlineHours}h` : "業務ルール: 期限超過を自動拒否"}
                </text>
              </g>

              {/* CLASS 2: Asset (x=415, y=25, w=270, h=215) */}
              <g transform="translate(415, 25)">
                <rect
                  width="270"
                  height="215"
                  rx="8"
                  fill="#ffffff"
                  stroke={isAfter && evaluation.hasCascadeRisk ? "#e11d48" : "#1e293b"}
                  strokeWidth="2.5"
                />
                <path d="M 1.5 8 Q 1.5 1.5 8 1.5 L 262 1.5 Q 268.5 1.5 268.5 8 L 268.5 48 L 1.5 48 Z" fill="#f1f5f9" />
                <line x1="0" y1="48" x2="270" y2="48" stroke="#475569" strokeWidth="2" />
                <text x="135" y="19" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#475569">
                  &lt;&lt;Entity&gt;&gt;
                </text>
                <text x="135" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  Asset {isAfter ? `(${asset.id})` : ""}
                </text>

                {/* Attributes */}
                <text x="12" y="72" fontSize="11.5" fill="#334155">- id: String</text>
                <text x="258" y="72" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#0f172a" : "#94a3b8"}>
                  {isAfter ? `"${asset.id}"` : "null"}
                </text>

                <text x="12" y="96" fontSize="11.5" fill="#334155">- availability: Number</text>
                <text x="258" y="96" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#be123c" : "#94a3b8"}>
                  {isAfter ? `${asset.availability}% → ${evaluation.projectedAvailability}%` : "null"}
                </text>

                <text x="12" y="120" fontSize="11.5" fill="#334155">- status: String</text>
                <text x="258" y="120" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#0f172a" : "#94a3b8"}>
                  {isAfter ? `"${asset.status}"` : "null"}
                </text>

                {/* Methods Compartment */}
                <line x1="0" y1="158" x2="270" y2="158" stroke="#475569" strokeWidth="2" />
                <rect x="1.5" y="159" width="267" height="54.5" rx="6" fill="#ecfdf5" />
                <text x="12" y="182" fontSize="11" fontWeight="bold" fill="#065f46">
                  + predictAvailability(shortage): %
                </text>
                <text x="12" y="200" fontSize="10" fill="#047857">
                  {isAfter ? `予測稼働率: ${evaluation.projectedAvailability}%` : "業務ルール: 部品不足時の低下予測"}
                </text>
              </g>

              {/* CLASS 3: Part (x=810, y=25, w=290, h=215) */}
              <g transform="translate(810, 25)">
                <rect
                  width="290"
                  height="215"
                  rx="8"
                  fill="#ffffff"
                  stroke={isAfter ? "#d97706" : "#1e293b"}
                  strokeWidth="2.5"
                />
                <path d="M 1.5 8 Q 1.5 1.5 8 1.5 L 282 1.5 Q 288.5 1.5 288.5 8 L 288.5 48 L 1.5 48 Z" fill="#f1f5f9" />
                <line x1="0" y1="48" x2="290" y2="48" stroke="#475569" strokeWidth="2" />
                <text x="145" y="19" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#475569">
                  &lt;&lt;Entity&gt;&gt;
                </text>
                <text x="145" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  Part {isAfter ? `(${part.id})` : ""}
                </text>

                {/* Attributes */}
                <text x="12" y="72" fontSize="11.5" fill="#334155">- id: String</text>
                <text x="278" y="72" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#0f172a" : "#94a3b8"}>
                  {isAfter ? `"${part.id}"` : "null"}
                </text>

                <text x="12" y="96" fontSize="11.5" fill="#334155">- requiredQty: Number</text>
                <text x="278" y="96" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#0f172a" : "#94a3b8"}>
                  {isAfter ? `${part.requiredQty}個` : "null"}
                </text>

                <text x="12" y="120" fontSize="11.5" fill="#334155">- hazardClass: String</text>
                <text x="278" y="120" fontSize="11.5" fontWeight="bold" textAnchor="end" fill={isAfter ? "#b45309" : "#94a3b8"}>
                  {isAfter ? `"Class-1.4S"` : "null"}
                </text>

                {/* Methods Compartment */}
                <line x1="0" y1="158" x2="290" y2="158" stroke="#475569" strokeWidth="2" />
                <rect x="1.5" y="159" width="287" height="54.5" rx="6" fill="#ecfdf5" />
                <text x="12" y="182" fontSize="11" fontWeight="bold" fill="#065f46">
                  + requiresContainer(trn): +28h/0h
                </text>
                <text x="12" y="200" fontSize="10" fill="#047857">
                  安全輸送規定: 民間混載時は換装+28h
                </text>
              </g>

              {/* ============================================================
                  3. CLASS BOXES (BOTTOM ROW: Depot, Transport)
                 ============================================================ */}

              {/* CLASS 4: Depot (x=60, y=355, w=450, h=230) */}
              <g transform="translate(60, 355)">
                <rect
                  width="450"
                  height="230"
                  rx="8"
                  fill="#ffffff"
                  stroke={isAfter ? "#0284c7" : "#1e293b"}
                  strokeWidth="2.5"
                />
                <path d="M 1.5 8 Q 1.5 1.5 8 1.5 L 442 1.5 Q 448.5 1.5 448.5 8 L 448.5 48 L 1.5 48 Z" fill="#f1f5f9" />
                <line x1="0" y1="48" x2="450" y2="48" stroke="#475569" strokeWidth="2" />
                <text x="225" y="19" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#475569">
                  &lt;&lt;Entity&gt;&gt;
                </text>
                <text x="225" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  Depot（補給拠点） {isAfter ? `[不足: ${evaluation.shortageQty}個]` : ""}
                </text>

                {/* Left: Schema Types */}
                <text x="14" y="72" fontSize="11.5" fill="#334155">- id: String</text>
                <text x="14" y="96" fontSize="11.5" fill="#334155">- stockQty: Number</text>
                <text x="14" y="120" fontSize="11.5" fill="#334155">- nextReplenish: Number</text>
                <text x="14" y="144" fontSize="11.5" fill="#334155">- nightRestriction: Boolean</text>

                <line x1="215" y1="56" x2="215" y2="162" stroke="#cbd5e1" strokeWidth="1.5" />

                {/* Right: Instance Values */}
                {isAfter ? (
                  <>
                    <text x="228" y="75" fontSize="11.5" fontWeight="bold" fill="#be123c">
                      [DEP-RMT] 在庫:{depRmt.prt01Stock} / 補充:{depRmt.nextReplenishmentHours}h後
                    </text>
                    <text x="228" y="99" fontSize="11.5" fontWeight="bold" fill="#b45309">
                      夜間着陸制限: true (+18h待機)
                    </text>
                    <line x1="225" y1="112" x2="438" y2="112" stroke="#e2e8f0" strokeWidth="1.5" />
                    <text x="228" y="135" fontSize="11.5" fontWeight="bold" fill="#047857">
                      [DEP-MAIN] 本土在庫: {depMain.prt01Stock}個 (融通可)
                    </text>
                  </>
                ) : (
                  <>
                    <text x="228" y="84" fontSize="11.5" fill="#94a3b8">
                      instance[0]: null (未注入)
                    </text>
                    <text x="228" y="114" fontSize="11.5" fill="#94a3b8">
                      instance[1]: null (未注入)
                    </text>
                  </>
                )}

                {/* Methods Compartment */}
                <line x1="0" y1="170" x2="450" y2="170" stroke="#475569" strokeWidth="2" />
                <rect x="1.5" y="171" width="447" height="57.5" rx="6" fill="#ecfdf5" />
                <text x="14" y="194" fontSize="11.5" fontWeight="bold" fill="#065f46">
                  + calcEffectiveStock(deadlineHours): Number
                </text>
                <text x="14" y="213" fontSize="10.5" fill="#047857">
                  業務ルール: 任務期限内に間に合う定期補充のみ有効在庫へ合算
                </text>
              </g>

              {/* CLASS 5: Transport (x=660, y=355, w=440, h=230) */}
              <g transform="translate(660, 355)">
                <rect
                  width="440"
                  height="230"
                  rx="8"
                  fill="#ffffff"
                  stroke={isAfter ? "#059669" : "#1e293b"}
                  strokeWidth="2.5"
                />
                <path d="M 1.5 8 Q 1.5 1.5 8 1.5 L 432 1.5 Q 438.5 1.5 438.5 8 L 438.5 48 L 1.5 48 Z" fill="#f1f5f9" />
                <line x1="0" y1="48" x2="440" y2="48" stroke="#475569" strokeWidth="2" />
                <text x="220" y="19" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#475569">
                  &lt;&lt;Entity&gt;&gt;
                </text>
                <text x="220" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  Transport（輸送手段）
                </text>

                {/* Left: Schema Types */}
                <text x="14" y="72" fontSize="11.5" fill="#334155">- id: String</text>
                <text x="14" y="96" fontSize="11.5" fill="#334155">- baseEtaHours: Number</text>
                <text x="14" y="120" fontSize="11.5" fill="#334155">- isMilitaryOnly: Boolean</text>
                <text x="14" y="144" fontSize="11.5" fill="#334155">- nightCapable: Boolean</text>

                <line x1="205" y1="56" x2="205" y2="162" stroke="#cbd5e1" strokeWidth="1.5" />

                {/* Right: Instance Values */}
                {isAfter ? (
                  <>
                    <rect x="214" y="58" width="216" height="44" rx="5" fill="#fff1f2" stroke="#fda4af" strokeWidth="1.5" />
                    <text x="222" y="76" fontSize="11.5" fontWeight="bold" fill="#9f1239">
                      [{trn01.id}] 36+24+18 = {trn01.durationHours}h
                    </text>
                    <text x="222" y="94" fontSize="10.5" fontWeight="bold" fill="#be123c">
                      → 期限超過のためルール除外
                    </text>

                    <rect x="214" y="110" width="216" height="44" rx="5" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
                    <text x="222" y="128" fontSize="11.5" fontWeight="bold" fill="#065f46">
                      [{trn02.id}] 48+0+0 = {trn02.durationHours}h
                    </text>
                    <text x="222" y="146" fontSize="10.5" fontWeight="bold" fill="#047857">
                      → 軍用・夜間対応（適合）
                    </text>
                  </>
                ) : (
                  <>
                    <text x="218" y="84" fontSize="11.5" fill="#94a3b8">
                      instance[0]: null (未注入)
                    </text>
                    <text x="218" y="114" fontSize="11.5" fill="#94a3b8">
                      instance[1]: null (未注入)
                    </text>
                  </>
                )}

                {/* Methods Compartment */}
                <line x1="0" y1="170" x2="440" y2="170" stroke="#475569" strokeWidth="2" />
                <rect x="1.5" y="171" width="437" height="57.5" rx="6" fill="#ecfdf5" />
                <text x="14" y="194" fontSize="11.5" fontWeight="bold" fill="#065f46">
                  + calcEffectiveArrival(part, depot): Number
                </text>
                <text x="14" y="213" fontSize="10.5" fill="#047857">
                  業務ルール: 基本輸送 + コンテナ換装 + 夜間待機 を厳密合算
                </text>
              </g>
            </svg>
          </div>

          {/* Bottom Explanation */}
          <div className="mx-auto mt-3 max-w-[1120px] rounded-xl border-2 border-slate-300 bg-slate-50 p-3 text-xs text-slate-900">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" strokeWidth={2.5} />
              <p className="leading-relaxed">
                <strong>単なるグラフDBとの違い：</strong>{" "}
                グラフDBはノードと線の「つながり」を保持するだけですが、オントロジーでは各クラスに
                <strong>
                  業務ルール（安全輸送規定によるコンテナ換装+28hや夜間着陸制限+18hの計算メソッド）
                </strong>
                が組み込まれています。そのため「データ注入後」に切り替えた瞬間に、単体では運行可能に見える{" "}
                <code className="rounded border border-rose-300 bg-rose-100 px-1 font-extrabold text-rose-900">
                  TRN-01
                </code>{" "}
                が実効74hとして自動除外されます。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
