"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Compass, Crosshair, ShieldAlert } from "lucide-react";
import { useDemoStore } from "@/store/useDemoStore";

export function MissionBriefingBanner() {
  const mission = useDemoStore((s) => s.mission);
  const asset = useDemoStore((s) => s.asset);
  const part = useDemoStore((s) => s.part);
  const evaluation = useDemoStore((s) => s.evaluation);
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="rounded-xl border border-slate-700/80 bg-gradient-to-r from-[#0b1528] via-[#0d1930] to-[#0b1528] px-4 py-2.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-200">
            <Compass className="h-3.5 w-3.5 text-cyan-300" />
            <span>任務ブリーフィング · {mission.id}</span>
          </span>
          <span className="text-xs font-bold text-slate-100 sm:text-sm">{mission.name}（展開海域: {mission.area}）</span>
        </div>
        <button type="button" onClick={() => setExpanded((v) => !v)} className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300 hover:bg-slate-700 hover:text-white">
          <span>{expanded ? "任務概要を折りたたむ" : "任務概要を表示"}</span>
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>
      {expanded && (
        <div className="mt-2.5 grid grid-cols-1 items-center gap-3 border-t border-slate-800/90 pt-2.5 text-xs lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-6">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0 rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">状況</span>
              <p className="leading-relaxed text-slate-300">
                南西諸島周辺海域における広域警戒監視オペレーションの展開にあたり、主力無人機 <code className="rounded bg-slate-800 px-1 font-mono text-cyan-200">{asset.id}</code>（{asset.name}）の推進モジュール（<code className="rounded bg-slate-800 px-1 font-mono text-cyan-200">{part.id}</code>）に<strong className="text-rose-300">緊急交換が2個発生</strong>している（前方拠点の在庫不足）。
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded bg-cyan-600/30 border border-cyan-400/50 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                <Crosshair className="h-2.5 w-2.5" />任務
              </span>
              <p className="leading-relaxed text-slate-100">
                所定の任務開始時刻（{mission.deadlineHours}時間後）までに <code className="rounded bg-slate-800 px-1 font-mono text-cyan-200">{asset.id}</code> の<strong className="text-amber-300">稼働率 {mission.requiredAvailability}% 以上を確保して即応状態とするため、不足部品（<code className="font-mono text-cyan-200">{part.id}</code>）の至急調達および輸送手配を行え。</strong>
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono lg:col-span-6">
            <div className="rounded-lg border-2 border-slate-300 bg-white px-2.5 py-1.5 shadow-sm">
              <div className="text-[11px] font-bold text-slate-600">任務開始期限</div>
              <div className="mt-0.5 text-base font-extrabold text-amber-600 sm:text-lg">{mission.deadlineHours}時間後</div>
            </div>
            <div className="rounded-lg border-2 border-slate-300 bg-white px-2.5 py-1.5 shadow-sm">
              <div className="text-[11px] font-bold text-slate-600">任務必要稼働率</div>
              <div className="mt-0.5 text-base font-extrabold text-sky-700 sm:text-lg">{mission.requiredAvailability}% 以上</div>
            </div>
            <div className="rounded-lg border-2 border-slate-300 bg-white px-2.5 py-1.5 shadow-sm">
              <div className="text-[11px] font-bold text-slate-600">現在の予測稼働率</div>
              <div className={`mt-0.5 flex items-center gap-1 text-base font-extrabold sm:text-lg ${evaluation.hasCascadeRisk ? "text-rose-600" : "text-emerald-700"}`}>
                {evaluation.hasCascadeRisk && <ShieldAlert className="h-4 w-4 shrink-0" />}
                <span>{evaluation.projectedAvailability}% ({evaluation.hasCascadeRisk ? "基準未達" : "基準達成"})</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
