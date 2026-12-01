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
            <Compass className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>任務ブリーフィング · {mission.id}</span>
          </span>
          <span className="text-xs font-bold text-slate-100 sm:text-sm">
            {mission.name}（展開海域: {mission.area}）
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          <span>{expanded ? "任務概要を折りたたむ" : "任務概要を表示"}</span>
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 border-t border-slate-800/90 pt-2.5 text-xs lg:grid-cols-12">
          <div className="flex items-start gap-2 lg:col-span-6">
            <Crosshair className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
            <p className="leading-relaxed text-slate-300">
              <strong className="text-slate-100">任務目的・状況：</strong>
              南西諸島周辺海域における広域警戒監視オペレーション。指定の任務開始時刻までに、主力無人機{" "}
              <code className="rounded bg-slate-800 px-1 font-mono text-cyan-200">{asset.id}</code>（{asset.name}）を{" "}
              <strong className="text-amber-300">稼働率 {mission.requiredAvailability}% 以上</strong>{" "}
              の即応状態で出動させる必要があるが、推進モジュール（<code className="rounded bg-slate-800 px-1 font-mono text-cyan-200">{part.id}</code>）の緊急交換が2個発生している。
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-[11px] lg:col-span-6">
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">任務開始期限</div>
              <div className="mt-0.5 font-bold text-amber-300">{mission.deadlineHours}時間後</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">任務必要稼働率</div>
              <div className="mt-0.5 font-bold text-cyan-300">
                {mission.requiredAvailability}% 以上
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">現在の予測稼働率</div>
              <div
                className={`mt-0.5 flex items-center gap-1 font-bold ${
                  evaluation.hasCascadeRisk ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {evaluation.hasCascadeRisk && <ShieldAlert className="h-3 w-3 shrink-0" />}
                <span>
                  {evaluation.projectedAvailability}% ({evaluation.hasCascadeRisk ? "基準未達" : "基準達成"})
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
