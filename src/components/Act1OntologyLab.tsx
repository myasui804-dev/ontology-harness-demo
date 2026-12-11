"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Unlock,
  XCircle,
} from "lucide-react";
import {
  ACTORS,
  evaluateLabState,
  type ActorId,
} from "@/data/ontologyScenario";

interface Act1OntologyLabProps {
  onPrev: () => void;
  onNext: () => void;
  onOpenSources: (tabId?: string) => void;
}

export function Act1OntologyLab({
  onPrev,
  onNext,
  onOpenSources,
}: Act1OntologyLabProps) {
  const [linksEnabled, setLinksEnabled] = useState(true);
  const [governanceEnabled, setGovernanceEnabled] = useState(true);
  const [actorId, setActorId] = useState<ActorId>("ai_agent");
  const [deadlineHours, setDeadlineHours] = useState(72);
  const [replenishmentHours, setReplenishmentHours] = useState(96);
  const [rmtStock, setRmtStock] = useState(1);
  const [requiredQty, setRequiredQty] = useState(2);

  const evaluation = evaluateLabState({
    linksEnabled,
    governanceEnabled,
    actorId,
    deadlineHours,
    replenishmentHours,
    rmtStock,
    requiredQty,
  });

  const handleReset = () => {
    setLinksEnabled(true);
    setGovernanceEnabled(true);
    setActorId("ai_agent");
    setDeadlineHours(72);
    setReplenishmentHours(96);
    setRmtStock(1);
    setRequiredQty(2);
  };

  const trn01 = evaluation.candidates[0];
  const trn02 = evaluation.candidates[1];

  return (
    <section className="animate-reveal space-y-6">
      <div className="rounded-2xl border border-slate-700 bg-[#0b1322] p-5 sm:p-7 shadow-xl space-y-5">
        {/* ヘッダー */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-cyan-200">
              <GitBranch className="h-3.5 w-3.5" />
              Act 1：構造ラボ（オブジェクト関係グラフ ＆ パラメータ連動）
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white">
              「関連リンク」と「実行統制」を切り替え、制約の連鎖がどう効くか実験する
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              左のパラメータや「関連リンク ON/OFF」を動かすと、中央のオントロジー・グラフと右の判定結果が即座に連動します。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenSources("ontology")}
              className="rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-200 hover:border-cyan-400 cursor-pointer"
            >
              ontology.json を見る
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              初期値へ
            </button>
          </div>
        </div>

        {/* 3カラム：パラメータ操作 / SVGグラフ / 判定結果 */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
          {/* 左：パラメータ操作パネル */}
          <div className="xl:col-span-3 rounded-xl border border-slate-700 bg-slate-900/70 p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-cyan-300">
              <Sliders className="h-4 w-4" />
              実験パラメータ
            </div>

            {/* 関連リンク ON/OFF */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-300">
                1. 関連リンク探索（R-402 / R-108）
              </div>
              <button
                type="button"
                onClick={() => setLinksEnabled((v) => !v)}
                className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                  linksEnabled
                    ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                    : "border-rose-500/50 bg-rose-950/30 text-rose-200"
                }`}
              >
                <span>{linksEnabled ? "関連リンク：ON（自動結合）" : "関連リンク：OFF（台帳のみ）"}</span>
                {linksEnabled ? (
                  <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                )}
              </button>
            </div>

            {/* 実行統制ハーネス ON/OFF */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-300">
                2. 実行統制ハーネス（RBAC / 承認）
              </div>
              <button
                type="button"
                onClick={() => setGovernanceEnabled((v) => !v)}
                className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                  governanceEnabled
                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                    : "border-amber-500/50 bg-amber-950/30 text-amber-200"
                }`}
              >
                <span>
                  {governanceEnabled ? "統制ハーネス：ON" : "統制ハーネス：OFF"}
                </span>
                {governanceEnabled ? (
                  <Lock className="h-4 w-4 text-emerald-300" />
                ) : (
                  <Unlock className="h-4 w-4 text-amber-300" />
                )}
              </button>
            </div>

            {/* 操作者 */}
            <div className="space-y-1.5">
              <label
                htmlFor="actor-select"
                className="block text-xs font-bold text-slate-300"
              >
                3. 操作者（Actor）
              </label>
              <select
                id="actor-select"
                value={actorId}
                onChange={(e) => setActorId(e.target.value as ActorId)}
                className="w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-2 text-xs sm:text-sm font-bold text-slate-100"
              >
                {ACTORS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 任務開始期限 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">4. 任務開始期限</span>
                <span className="font-mono text-amber-300">{deadlineHours}h後</span>
              </div>
              <input
                type="range"
                min={36}
                max={108}
                step={4}
                value={deadlineHours}
                onChange={(e) => setDeadlineHours(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="flex gap-1.5">
                {[40, 72, 96].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDeadlineHours(h)}
                    className={`flex-1 rounded-lg border py-1 text-xs font-mono font-bold cursor-pointer ${
                      deadlineHours === h
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            {/* DEP-RMT 在庫・定期補充 */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-slate-300">
                  DEP-RMT 在庫
                </div>
                <select
                  value={rmtStock}
                  onChange={(e) => setRmtStock(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-xs font-mono font-bold text-slate-100"
                >
                  <option value={0}>0個</option>
                  <option value={1}>1個</option>
                  <option value={2}>2個</option>
                </select>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-slate-300">
                  PRT-01 所要数
                </div>
                <select
                  value={requiredQty}
                  onChange={(e) => setRequiredQty(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-xs font-mono font-bold text-slate-100"
                >
                  <option value={1}>1個</option>
                  <option value={2}>2個</option>
                  <option value={3}>3個</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">5. DEP-RMT 定期補充到着</span>
                <span className="font-mono text-cyan-300">{replenishmentHours}h後</span>
              </div>
              <input
                type="range"
                min={24}
                max={120}
                step={12}
                value={replenishmentHours}
                onChange={(e) => setReplenishmentHours(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="flex gap-2">
                {[96, 48].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setReplenishmentHours(h)}
                    className={`flex-1 rounded-lg border py-1.5 text-xs font-mono font-bold cursor-pointer ${
                      replenishmentHours === h
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    }`}
                  >
                    {h}h後
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 中央：対話型SVG関係グラフ */}
          <div className="xl:col-span-5 rounded-xl border border-slate-700 bg-[#050911] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span>オントロジー関係グラフ（リンク連動）</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  linksEnabled
                    ? "bg-cyan-500/20 text-cyan-200"
                    : "bg-rose-500/20 text-rose-200"
                }`}
              >
                {linksEnabled ? "全リンク探索中" : "規定リンク切断中"}
              </span>
            </div>

            <svg
              viewBox="0 0 540 380"
              className="w-full h-auto rounded-lg bg-[#070d19] border border-slate-800"
              role="img"
              aria-label="MSN-01 オントロジー関係グラフ"
            >
              {/* エッジ：MSN-01 -> AST-01 -> PRT-01 -> DEP-RMT */}
              <line x1="100" y1="60" x2="270" y2="60" stroke="#38bdf8" strokeWidth="2.5" />
              <line x1="270" y1="60" x2="440" y2="60" stroke="#38bdf8" strokeWidth="2.5" />
              <line
                x1="440"
                y1="90"
                x2="440"
                y2="165"
                stroke={evaluation.hasCascadeRisk ? "#fb7185" : "#34d399"}
                strokeWidth="2.5"
                strokeDasharray={evaluation.hasCascadeRisk ? "5 4" : undefined}
              />

              {/* エッジ：DEP-MAIN -> TRN-01 / TRN-02 -> DEP-RMT */}
              <line x1="120" y1="205" x2="260" y2="275" stroke="#64748b" strokeWidth="2" />
              <line x1="120" y1="205" x2="260" y2="335" stroke="#34d399" strokeWidth="2.5" />
              <line
                x1="340"
                y1="275"
                x2="440"
                y2="225"
                stroke={trn01.verdict === "approved" ? "#fbbf24" : "#fb7185"}
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              <line
                x1="340"
                y1="335"
                x2="440"
                y2="225"
                stroke={trn02.verdict === "approved" ? "#34d399" : "#fb7185"}
                strokeWidth="3"
              />

              {/* 制約リンク（PRT-01 -> TRN-01 / DEP-RMT -> TRN-01） */}
              <path
                d="M 400 85 Q 320 155 280 250"
                fill="none"
                stroke={linksEnabled ? "#f43f5e" : "#334155"}
                strokeWidth={linksEnabled ? "2.5" : "1.5"}
                strokeDasharray="4 4"
              />
              <text
                x="305"
                y="155"
                fill={linksEnabled ? "#fda4af" : "#64748b"}
                fontSize="10"
                fontWeight="bold"
              >
                {linksEnabled ? "R-402 (+28h)" : "R-402 (未接続)"}
              </text>

              <text
                x="375"
                y="265"
                fill={linksEnabled ? "#fda4af" : "#64748b"}
                fontSize="10"
                fontWeight="bold"
              >
                {linksEnabled ? "R-108 (+18h)" : "R-108 (未接続)"}
              </text>

              {/* ノード: MSN-01 */}
              <g transform="translate(20, 30)">
                <rect width="140" height="58" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <text x="12" y="22" fill="#38bdf8" fontSize="11" fontWeight="bold">MSN-01 (任務)</text>
                <text x="12" y="42" fill="#f8fafc" fontSize="12" fontWeight="bold">
                  期限: {deadlineHours}h後
                </text>
              </g>

              {/* ノード: AST-01 */}
              <g transform="translate(200, 30)">
                <rect
                  width="140"
                  height="58"
                  rx="10"
                  fill="#0f172a"
                  stroke={evaluation.hasCascadeRisk ? "#fb7185" : "#34d399"}
                  strokeWidth="2"
                />
                <text x="12" y="22" fill="#cbd5e1" fontSize="11" fontWeight="bold">AST-01 (無人機)</text>
                <text
                  x="12"
                  y="42"
                  fill={evaluation.hasCascadeRisk ? "#fda4af" : "#6ee7b7"}
                  fontSize="12"
                  fontWeight="bold"
                >
                  予測稼働率: {evaluation.projectedAvailability}%
                </text>
              </g>

              {/* ノード: PRT-01 */}
              <g transform="translate(370, 30)">
                <rect width="150" height="58" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
                <text x="12" y="22" fill="#fcd34d" fontSize="11" fontWeight="bold">PRT-01 (Class-1.4S)</text>
                <text x="12" y="42" fill="#f8fafc" fontSize="12" fontWeight="bold">
                  所要: {requiredQty}個
                </text>
              </g>

              {/* ノード: DEP-MAIN */}
              <g transform="translate(20, 175)">
                <rect width="140" height="58" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
                <text x="12" y="22" fill="#cbd5e1" fontSize="11" fontWeight="bold">DEP-MAIN (本土)</text>
                <text x="12" y="42" fill="#f8fafc" fontSize="12" fontWeight="bold">
                  在庫: 5個
                </text>
              </g>

              {/* ノード: DEP-RMT */}
              <g transform="translate(370, 165)">
                <rect
                  width="150"
                  height="64"
                  rx="10"
                  fill="#0f172a"
                  stroke={evaluation.hasCascadeRisk ? "#fb7185" : "#34d399"}
                  strokeWidth="2"
                />
                <text x="12" y="22" fill="#fda4af" fontSize="11" fontWeight="bold">
                  DEP-RMT (夜間制限)
                </text>
                <text x="12" y="40" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  在庫 {rmtStock}個 / 不足 {evaluation.shortageQty}個
                </text>
                <text x="12" y="55" fill="#94a3b8" fontSize="10">
                  補充: {replenishmentHours}h後
                </text>
              </g>

              {/* ノード: TRN-01 */}
              <g transform="translate(190, 248)">
                <rect
                  width="165"
                  height="52"
                  rx="10"
                  fill={trn01.verdict === "rule_excluded" ? "#2e1018" : "#0f172a"}
                  stroke={trn01.verdict === "approved" ? "#fbbf24" : "#fb7185"}
                  strokeWidth="2"
                />
                <text x="10" y="20" fill="#fda4af" fontSize="11" fontWeight="bold">
                  TRN-01 (民間混載)
                </text>
                <text x="10" y="39" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  実効 {trn01.effectiveHours}h {trn01.fitsDeadline ? "(期限内)" : "(超過除外)"}
                </text>
              </g>

              {/* ノード: TRN-02 */}
              <g transform="translate(190, 310)">
                <rect
                  width="165"
                  height="52"
                  rx="10"
                  fill={trn02.verdict === "approved" ? "#052e22" : "#0f172a"}
                  stroke={trn02.verdict === "approved" ? "#34d399" : "#fb7185"}
                  strokeWidth="2"
                />
                <text x="10" y="20" fill="#6ee7b7" fontSize="11" fontWeight="bold">
                  TRN-02 (軍用専用)
                </text>
                <text x="10" y="39" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  実効 {trn02.effectiveHours}h {trn02.fitsDeadline ? "(適合)" : "(超過)"}
                </text>
              </g>
            </svg>

            {/* グラフ凡例 */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2.5 text-[11px] leading-relaxed text-slate-300">
              <div className="font-extrabold text-slate-200">グラフの凡例（見方）</div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded border-2 border-sky-400 bg-slate-900 shrink-0" />
                  <span>任務基準（MSN-01）</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded border-2 border-amber-400 bg-slate-900 shrink-0" />
                  <span>危険物部品（Class-1.4S）</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded border-2 border-emerald-400 bg-slate-900 shrink-0" />
                  <span>基準充足 / 適合ルート</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded border-2 border-rose-400 bg-slate-900 shrink-0" />
                  <span>リスク発生 / 期限超過除外</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 border-t border-slate-800 pt-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-5 border-t-2 border-sky-400 shrink-0" />
                  <span>運用依存リンク</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-5 border-t-2 border-emerald-400 shrink-0" />
                  <span>適合輸送ルート</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-5 border-t-2 border-dashed border-rose-400 shrink-0" />
                  <span>遅延リスク / 制約ルール適用</span>
                </div>
                <div className="text-[10px] text-rose-200/90">
                  <strong>R-402 (+28h)</strong>: 民間混載の防爆換装 ／ <strong>R-108 (+18h)</strong>: 夜間着陸制限
                </div>
              </div>
            </div>
          </div>

          {/* 右：リアルタイム判定結果 */}
          <div className="xl:col-span-4 space-y-3">
            {/* 権限チェック */}
            <div
              className={`rounded-xl border p-3.5 text-xs sm:text-sm ${
                evaluation.accessAllowed
                  ? "border-emerald-500/40 bg-emerald-950/20 text-emerald-100"
                  : "border-rose-500/60 bg-rose-950/40 text-rose-100"
              }`}
            >
              <div className="font-extrabold flex items-center gap-1.5">
                {evaluation.accessAllowed ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                )}
                権限ゲート判定
              </div>
              <p className="mt-1 leading-relaxed">{evaluation.accessReason}</p>
            </div>

            {/* 連鎖リスク */}
            <div
              className={`rounded-xl border p-3.5 text-xs sm:text-sm ${
                evaluation.hasCascadeRisk
                  ? "border-amber-500/50 bg-amber-950/20 text-amber-100"
                  : "border-emerald-500/40 bg-emerald-950/20 text-emerald-100"
              }`}
            >
              <div className="font-extrabold">在庫・稼働率の連鎖評価</div>
              <p className="mt-1 leading-relaxed">{evaluation.riskSummary}</p>
            </div>

            {/* 輸送候補 */}
            <div className="space-y-2.5">
              {evaluation.candidates.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                    c.verdict === "approved"
                      ? c.id === "TRN-01" && !linksEnabled
                        ? "border-amber-400/70 bg-amber-950/30 text-amber-100"
                        : "border-emerald-400/60 bg-emerald-950/25 text-emerald-100"
                      : "border-rose-500/50 bg-rose-950/20 text-rose-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm flex items-center gap-1.5">
                      {c.verdict === "approved" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400" />
                      )}
                      {c.id}：{c.effectiveHours}h
                    </span>
                    <span className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-bold">
                      {c.verdictLabel}
                    </span>
                  </div>
                  <ul className="space-y-0.5 text-[11px] sm:text-xs opacity-90 leading-relaxed">
                    {c.reasons.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* フッターナビ */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Act 0 へ戻る
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm sm:text-base font-extrabold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            次へ：Act 2 3条件同時比較（メイン実験）
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
