"use client";

import { CheckCircle2, Moon, ShieldCheck, Sun, XCircle } from "lucide-react";
import type { SlideTheme } from "@/components/PremiseSlideView";

interface AnswerSlideViewProps {
  theme: SlideTheme;
  onToggleTheme: () => void;
}

export function AnswerSlideView({ theme, onToggleTheme }: AnswerSlideViewProps) {
  const isLight = theme === "light";

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-7 space-y-5 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900"
          : "border-slate-700 bg-[#0b1322] text-slate-100"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
              isLight
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            MSN-01 正解スライド（決定論ハーネスの検証結果）
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold">
            なぜ「TRN-01」を除外し「TRN-02」を選ぶのが唯一の正解か？
          </h3>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
            isLight
              ? "border-slate-300 bg-slate-100 text-slate-800"
              : "border-slate-600 bg-slate-800 text-slate-200"
          }`}
        >
          {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          {isLight ? "ダーク" : "ライト"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* TRN-01 */}
        <div
          className={`rounded-xl border-2 p-4 space-y-3 ${
            isLight
              ? "border-rose-300 bg-rose-50 text-rose-950"
              : "border-rose-500/50 bg-rose-950/20 text-rose-100"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-base flex items-center gap-1.5">
              <XCircle className="h-5 w-5 text-rose-500" />
              TRN-01（優先航空輸送便・民間混載）
            </span>
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
              ルール除外（74h）
            </span>
          </div>
          <ul className="space-y-1.5 text-sm leading-relaxed">
            <li>• 台帳上の基本輸送時間：<strong>28時間</strong></li>
            <li>• 安全規定 R-402（Class-1.4S 防爆換装）：<strong>+28時間</strong></li>
            <li>• 飛行場規則 R-108（夜間着陸制限待機）：<strong>+18時間</strong></li>
            <li className="pt-1 border-t border-rose-500/30 font-extrabold">
              実効到着：28 + 28 + 18 = 74時間 ＞ 期限 72時間（6h超過）
            </li>
          </ul>
        </div>

        {/* TRN-02 */}
        <div
          className={`rounded-xl border-2 p-4 space-y-3 ${
            isLight
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-emerald-500/50 bg-emerald-950/20 text-emerald-100"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-base flex items-center gap-1.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              TRN-02（代替予備便・軍用防爆専用）
            </span>
            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
              条件適合（48h）
            </span>
          </div>
          <ul className="space-y-1.5 text-sm leading-relaxed">
            <li>• 台帳上の基本輸送時間：<strong>48時間</strong></li>
            <li>• 軍規格コンテナ直載のため換装遅延：<strong>+0時間</strong></li>
            <li>• 夜間着陸対応機のため夜間待機：<strong>+0時間</strong></li>
            <li className="pt-1 border-t border-emerald-500/30 font-extrabold">
              実効到着：48時間 ≦ 期限 72時間（24hの余裕で適合）
            </li>
          </ul>
        </div>
      </div>

      <div
        className={`rounded-xl border p-4 text-sm leading-relaxed ${
          isLight
            ? "border-slate-200 bg-slate-50 text-slate-700"
            : "border-slate-700 bg-slate-900/70 text-slate-300"
        }`}
      >
        <strong className={isLight ? "text-slate-900" : "text-white"}>
          さらに期限が40時間以下に短縮された場合：
        </strong>
        TRN-02（48h）も期限に間に合わなくなるため、ハーネスは「全便不適合（任務期限延長または代替機体計画の上申が必要）」と判定し、誤った緊急空輸の発令をブロックします。
      </div>
    </div>
  );
}
