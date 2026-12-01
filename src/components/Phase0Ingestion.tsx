"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Link2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { FIELD_DAILY_REPORT, RAW_LEDGER_CSV } from "@/lib/ontology";
import { useDemoStore } from "@/store/useDemoStore";
import { UmlClassDiagramModal } from "@/components/UmlClassDiagramModal";

const SAFETY_REGULATION_DOC = `[安全輸送規定・危険物取扱規則 REV-2026.04]
・対象品目: PRT-01（高出力推進モジュール / 火工品・危険物等級 Class-1.4S）
・民間混載輸送（TRN-01等）適用時: 専用防爆コンテナへの換装および税関・保安検査のため、基本輸送時間に対し一律 +24時間 の追加所要時間が発生する。
・軍用専用輸送（TRN-02等）適用時: 軍規格コンテナ直載が可能なため、換装追加時間は +0時間。

[遠隔前方拠点 DEP-RMT 飛行場運用規則]
・夜間着陸制限: 滑走路灯火制限により夜間着陸非対応機の着陸不可。夜間非対応便（TRN-01等）は翌朝待機のため一律 +18時間 の遅延が発生する。`;

const INGEST_STEPS = [
  { step: 1, label: "CSV台帳・非構造化日報のトークン抽出＆正規化" },
  { step: 2, label: "オントロジー型検証（Mission / Asset / Part / Depot / Transport）" },
  { step: 3, label: "依存リンク構築（MSN-01 → AST-01 → PRT-01 → DEP / TRN）" },
];

export function Phase0Ingestion() {
  const ingested = useDemoStore((s) => s.ingested);
  const isIngesting = useDemoStore((s) => s.isIngesting);
  const ingestStep = useDemoStore((s) => s.ingestStep);
  const mission = useDemoStore((s) => s.mission);
  const asset = useDemoStore((s) => s.asset);
  const part = useDemoStore((s) => s.part);
  const depots = useDemoStore((s) => s.depots);
  const transports = useDemoStore((s) => s.transports);
  const evaluation = useDemoStore((s) => s.evaluation);
  const [umlOpen, setUmlOpen] = useState(false);
  const startIngestion = useDemoStore((s) => s.startIngestion);
  const setPhase = useDemoStore((s) => s.setPhase);

  return (
    <section aria-labelledby="phase0-heading" className="space-y-5">
      {/* Phase Intro */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div>
          <h2 id="phase0-heading" className="text-base font-bold text-slate-100">
            Phase 0: バラバラな既存データの注入とオントロジー変換
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            分断された台帳CSVと現場の自由記述日報を、決定論ハーネスがスキーマ検証したうえで単一のオントロジー・グラフへ構造化します。
          </p>
        </div>

        <button
          type="button"
          onClick={startIngestion}
          disabled={isIngesting || ingested}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            ingested
              ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 cursor-default"
              : isIngesting
                ? "border border-cyan-500/40 bg-cyan-500/20 text-cyan-200 cursor-wait"
                : "border border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.2)] hover:bg-cyan-500/30"
          }`}
        >
          {isIngesting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>スキーマ検証＆変換中...</span>
            </>
          ) : ingested ? (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>オントロジー変換完了</span>
            </>
          ) : (
            <>
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>ハーネスへデータ注入（スキーマ検証＆オントロジー変換）</span>
            </>
          )}
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Unstructured / Siloed Sources */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-xl border border-slate-800 bg-[#0b1322] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h3 className="text-sm font-bold text-slate-200">
                  データソース①（システムA DB）：装備管理台帳（CSV形式）
                </h3>
              </div>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                ledger_export.csv
              </span>
            </div>
            <p className="mb-2 text-[11px] text-slate-400">
              機体・在庫・輸送制約が別々の行に散在しており、関係性が明示されていません。
            </p>
            <pre className="max-h-60 overflow-auto rounded-lg border border-slate-800 bg-[#050911] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
              {RAW_LEDGER_CSV}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b1322] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-300" aria-hidden="true" />
                <h3 className="text-sm font-bold text-slate-200">
                  データソース②（システムB DB）：安全輸送規定・飛行場運用規則
                </h3>
              </div>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                safety_transport_reg.txt
              </span>
            </div>
            <p className="mb-2 text-[11px] text-slate-400">
              危険物等級（Class-1.4S）の専用コンテナ換装（+24h）と遠隔拠点の夜間着陸制限（+18h）を定めた規定文書です。
            </p>
            <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#050911] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
              {SAFETY_REGULATION_DOC}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b1322] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-sky-300" aria-hidden="true" />
                <h3 className="text-sm font-bold text-slate-200">
                  データソース③（非構造化データ）：現場整備員の日報テキスト
                </h3>
              </div>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                daily_report.txt
              </span>
            </div>
            <pre className="whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#050911] p-3 font-mono text-[11.5px] leading-relaxed text-slate-200">
              {FIELD_DAILY_REPORT}
            </pre>
          </div>
        </div>

        {/* Right: Harness Schema Validation & Generated Ontology */}
        <div className="flex flex-col rounded-xl border border-slate-800 bg-[#0b1322] p-4 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-100">
                ハーネス出力：構造化オントロジー・オブジェクト＆リンク
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUmlOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-bold text-cyan-200 transition-colors hover:bg-cyan-500/25"
              >
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>UMLクラス図（注入前/後）</span>
              </button>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                  ingested
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : isIngesting
                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-700 bg-slate-800 text-slate-400"
                }`}
              >
                {ingested ? "SCHEMA VERIFIED" : isIngesting ? "VALIDATING..." : "IDLE"}
              </span>
            </div>
          </div>

          {/* Pipeline Animation Status */}
          <div className="mb-4 space-y-2 rounded-lg border border-slate-800/80 bg-[#060b14] p-3">
            {INGEST_STEPS.map((s) => {
              const done = ingested || ingestStep > s.step;
              const active = isIngesting && ingestStep === s.step;
              return (
                <div
                  key={s.step}
                  className={`flex items-center gap-2.5 text-xs ${
                    done
                      ? "text-emerald-300"
                      : active
                        ? "text-cyan-300 font-semibold"
                        : "text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-400" aria-hidden="true" />
                  ) : (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-700 text-[10px]">
                      {s.step}
                    </span>
                  )}
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>

          {/* Generated Objects & Links */}
          {!ingested ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 bg-[#070c16] p-8 text-center">
              <Database className="mb-3 h-9 w-9 text-slate-600" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-300">
                まだオントロジーオブジェクトは生成されていません
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                上部の「ハーネスへデータ注入（スキーマ検証＆オントロジー変換）」を押下すると、CSVと日報からエンティティと依存リンクを抽出・正規化します。
              </p>
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between space-y-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-cyan-500/30 bg-slate-900/80 p-3">
                  <div className="font-mono text-[10px] font-bold text-cyan-300">
                    Mission · {mission.id}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-100">{mission.name}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">
                    開始期限: {mission.deadlineHours}h後
                  </div>
                </div>

                <div className="rounded-lg border border-cyan-500/30 bg-slate-900/80 p-3">
                  <div className="font-mono text-[10px] font-bold text-cyan-300">
                    Asset · {asset.id}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-100">{asset.name}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">
                    稼働率: {asset.availability}% / {asset.status}
                  </div>
                </div>

                <div className="rounded-lg border border-cyan-500/30 bg-slate-900/80 p-3">
                  <div className="font-mono text-[10px] font-bold text-cyan-300">
                    Part · {part.id}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-100">{part.name}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">
                    整備所要数: {part.requiredQty}個
                  </div>
                </div>

                <div className="rounded-lg border border-cyan-500/30 bg-slate-900/80 p-3">
                  <div className="font-mono text-[10px] font-bold text-cyan-300">
                    Depot · {depots.map((d) => d.id).join(" / ")}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-100">
                    前方在庫 {depots[0].prt01Stock}個 / 本土在庫 {depots[1].prt01Stock}個
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">
                    DEP-RMT定期補充: {depots[0].nextReplenishmentHours}h後
                  </div>
                </div>

                <div className="rounded-lg border border-cyan-500/30 bg-slate-900/80 p-3 sm:col-span-2">
                  <div className="font-mono text-[10px] font-bold text-cyan-300">
                    Transport · {transports.map((t) => t.id).join(" / ")}
                  </div>
                  <div className="mt-1 grid grid-cols-1 gap-1 font-mono text-[11px] text-slate-300 sm:grid-cols-2">
                    <div>TRN-01: {transports[0].durationHours}h ({transports[0].constraint})</div>
                    <div>TRN-02: {transports[1].durationHours}h ({transports[1].constraint})</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#060b14] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Link2 className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  生成された関係リンク（Ontology Links）
                </div>
                <ul className="space-y-1 font-mono text-[11px] text-slate-300">
                  <li>• [MSN-01] --(割当装備)--&gt; [AST-01]</li>
                  <li>• [AST-01] --(整備交換 所要2)--&gt; [PRT-01]</li>
                  <li>• [PRT-01] --(在庫照会)--&gt; [DEP-RMT] / [DEP-MAIN]</li>
                  <li>• [DEP-MAIN] --(安全輸送規定リンク)--&gt; [TRN-01(表面36h/実効78h)] / [TRN-02(48h適合)]</li>
                </ul>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPhase(1)}
                  className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-500/30 sm:text-sm"
                >
                  <span>Phase 1: 連鎖リスク検知へ進む</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <UmlClassDiagramModal
        open={umlOpen}
        onClose={() => setUmlOpen(false)}
        ingested={ingested}
        mission={mission}
        asset={asset}
        part={part}
        depots={depots}
        transports={transports}
        evaluation={evaluation}
      />
    </section>
  );
}
