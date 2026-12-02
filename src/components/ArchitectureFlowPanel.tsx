"use client";
import React, { useState } from "react";
import { useDemoStore } from "@/store/useDemoStore";
import { PhaseId } from "@/lib/ontology";

type NodeKey = "trigger" | "sources" | "ontology" | "llm" | "harness_down" | "hitl" | "audit";
const NODE_INFO: Record<NodeKey, { title: string; role: string; phase?: PhaseId }> = {
  trigger: { title: "業務トリガー / ミッション入力", role: "作戦計画 MSN-01 と期限（72h）を起点としてシステムへ投入します。", phase: 0 },
  sources: { title: "異種データソース統合（Phase 0）", role: "機体・部品・拠点在庫・輸送便の分散DBを統合しオントロジーへ取り込みます。", phase: 0 },
  ontology: { title: "オントロジー関係推論 & 上流ハーネス（Phase 1-2）", role: "制約ルール(R-402, R-108)を適用し、数値計算と最適候補(TRN-02)を100%確定させます。", phase: 1 },
  llm: { title: "外部LLM：Gemini / ChatGPT（推論・構造化変換）", role: "Zero-Guessing原則に基づき確定済みfactJsonのみを受け取り、ブリーフィング文と実行命令JSONを生成します。", phase: 2 },
  harness_down: { title: "下流ハーネス：6項目機械的バリデーション（Phase 3）", role: "LLM出力JSONの6項目を上流確定値と完全一致照合し、1項目でも不一致なら実行を自動ブロックします。", phase: 3 },
  hitl: { title: "Human-in-the-Loop（人間の最終承認ゲート）", role: "6項目ALL PASSを通過した安全な実行命令のみを兵站担当官へ提示し、最終承認を実行します。", phase: 3 },
  audit: { title: "監査ログ記録 & 外部システム実行連携", role: "承認されたタスク(TSK-104)を発行し、改ざん検知ハッシュ付きで監査証跡を永続化します。", phase: 3 },
};
export function ArchitectureFlowPanel() {
  const phase = useDemoStore((s) => s.phase);
  const setPhase = useDemoStore((s) => s.setPhase);
  const actionExecuted = useDemoStore((s) => s.actionExecuted);
  const [selected, setSelected] = useState<NodeKey>("ontology");
  const [open, setOpen] = useState(false);

  const isActive = (k: NodeKey) => {
    if (k === "sources") return phase === 0;
    if (k === "ontology") return phase === 1 || phase === 2;
    if (k === "llm") return phase === 2 || phase === 3;
    if (k === "harness_down" || k === "hitl") return phase === 3;
    if (k === "audit") return actionExecuted;
    return false;
  };
  const info = NODE_INFO[selected];
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          <h2 className="text-sm font-bold text-slate-100">システムアーキテクチャ・データフロー図（現在フェーズ連動）</h2>
        </div>
        <button onClick={() => setOpen(!open)} className="text-xs text-slate-400 hover:text-cyan-300">
          {open ? "▲ 折りたたむ" : "▼ 展開する"}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-3">
          <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-2">
            <svg viewBox="0 0 920 430" className="w-full min-w-[720px] h-auto select-none">
              <defs>
                <marker id="arr-b" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" /></marker>
                <marker id="arr-o" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#fb923c" /></marker>
                <marker id="arr-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#4ade80" /></marker>
              </defs>
              {/* 上部：外部LLM領域（オレンジ楕円） */}
              <ellipse cx="470" cy="82" rx="310" ry="68" fill="#431407" fillOpacity="0.45" stroke="#f97316" strokeWidth={isActive("llm") ? 3 : 1.5} />
              <ellipse cx="320" cy="82" rx="145" ry="48" fill="#7c2d12" fillOpacity="0.35" stroke="#fb923c" strokeDasharray="4 3" />
              <text x="650" y="34" fill="#fdba74" fontSize="11" fontWeight="bold">外部LLM領域（非決定論）</text>
              {/* 中央：決定論ハーネス領域（青枠） */}
              <rect x="175" y="175" width="525" height="195" rx="8" fill="#082f49" fillOpacity="0.4" stroke="#0284c7" strokeWidth="2" />
              <text x="188" y="195" fill="#7dd3fc" fontSize="11" fontWeight="bold">決定論ハーネス &amp; オントロジー基盤（100%確定処理）</text>
              {/* 1. 左端緑：トリガー */}
              <g onClick={() => setSelected("trigger")} className="cursor-pointer">
                <rect x="18" y="65" width="110" height="36" rx="6" fill="#14532d" stroke="#4ade80" strokeWidth="2" />
                <text x="73" y="87" textAnchor="middle" fill="#bbf7d0" fontSize="11" fontWeight="bold">作戦入力 MSN-01</text>
              </g>
              <line x1="128" y1="83" x2="182" y2="83" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
              {/* 2. 上部オレンジブロック群（LLM） */}
              <g onClick={() => setSelected("llm")} className="cursor-pointer">
                <rect x="188" y="63" width="112" height="38" rx="6" fill="#9a3412" stroke="#fb923c" strokeWidth={isActive("llm") ? 2.5 : 1.5} />
                <text x="244" y="80" textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="bold">プロンプト構築</text>
                <text x="244" y="93" textAnchor="middle" fill="#fed7aa" fontSize="9">factJson注入</text>
                <line x1="300" y1="82" x2="335" y2="82" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
                <rect x="340" y="63" width="115" height="38" rx="6" fill="#9a3412" stroke="#fb923c" strokeWidth={isActive("llm") ? 2.5 : 1.5} />
                <text x="397" y="80" textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="bold">外部LLM推論</text>
                <text x="397" y="93" textAnchor="middle" fill="#fed7aa" fontSize="9">Gemini / GPT</text>
                <line x1="455" y1="76" x2="495" y2="62" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
                <line x1="455" y1="88" x2="495" y2="102" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
                <rect x="500" y="42" width="185" height="32" rx="4" fill="#7c2d12" stroke="#fdba74" />
                <text x="592" y="62" textAnchor="middle" fill="#ffedd5" fontSize="10">人間向けブリーフィング文</text>
                <rect x="500" y="86" width="185" height="32" rx="4" fill="#7c2d12" stroke="#fdba74" />
                <text x="592" y="106" textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="bold">構造化実行命令 JSON (6項目)</text>
              </g>
              <line x1="244" y1="101" x2="244" y2="205" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
              <line x1="565" y1="118" x2="565" y2="205" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
              <line x1="605" y1="74" x2="605" y2="205" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
              {/* 3. 左下DB群（Phase 0） */}
              <g onClick={() => setSelected("sources")} className="cursor-pointer">
                {[215, 265, 315].map((y, idx) => (
                  <g key={y}>
                    <ellipse cx="62" cy={y} rx="42" ry="12" fill="#0f172a" stroke={isActive("sources") ? "#22d3ee" : "#38bdf8"} strokeWidth={isActive("sources") ? 2.5 : 1.5} />
                    <text x="62" y={y + 4} textAnchor="middle" fill="#bae6fd" fontSize="9">{["機体・部品DB", "拠点在庫DB", "輸送便DB"][idx]}</text>
                  </g>
                ))}
                <rect x="122" y="205" width="22" height="135" rx="4" fill="#1e293b" stroke="#64748b" />
                <line x1="144" y1="272" x2="195" y2="272" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
              </g>
              {/* 4. 中央左：オントロジー＆上流ハーネス（Phase 1-2） */}
              <g onClick={() => setSelected("ontology")} className="cursor-pointer">
                <rect x="200" y="210" width="225" height="125" rx="4" fill="#0c4a6e" stroke={isActive("ontology") ? "#22d3ee" : "#38bdf8"} strokeWidth={isActive("ontology") ? 3 : 1.5} />
                <rect x="212" y="242" width="95" height="75" rx="4" fill="#0369a1" stroke="#7dd3fc" />
                <text x="259" y="275" textAnchor="middle" fill="#f0f9ff" fontSize="10" fontWeight="bold">オントロジー</text>
                <text x="259" y="290" textAnchor="middle" fill="#bae6fd" fontSize="9">関係推論・ルール</text>
                <rect x="318" y="242" width="95" height="75" rx="4" fill="#0369a1" stroke="#7dd3fc" />
                <text x="365" y="275" textAnchor="middle" fill="#f0f9ff" fontSize="10" fontWeight="bold">上流ハーネス</text>
                <text x="365" y="290" textAnchor="middle" fill="#bae6fd" fontSize="9">数値確定・TRN-02</text>
              </g>
              <line x1="425" y1="265" x2="478" y2="225" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arr-b)" />
              {/* 5. 中央右：下流ハーネス3段（Phase 3） */}
              <g onClick={() => setSelected("harness_down")} className="cursor-pointer">
                <rect x="485" y="208" width="195" height="34" rx="5" fill="#0369a1" stroke="#7dd3fc" />
                <text x="582" y="229" textAnchor="middle" fill="#f0f9ff" fontSize="10">① 確定factJson &amp; 応答受信</text>
                <line x1="582" y1="242" x2="582" y2="256" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
                <rect x="485" y="260" width="195" height="36" rx="5" fill={isActive("harness_down") ? "#065f46" : "#0369a1"} stroke={isActive("harness_down") ? "#34d399" : "#7dd3fc"} strokeWidth="2" />
                <text x="582" y="282" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="bold">② 6項目機械的バリデーション</text>
                <rect x="485" y="318" width="195" height="36" rx="5" fill="#0369a1" stroke="#7dd3fc" />
                <text x="582" y="340" textAnchor="middle" fill="#f0f9ff" fontSize="10">③ 承認済アクション実行</text>
              </g>
              {/* 6. 右中央緑：Human-in-the-Loop */}
              <g onClick={() => setSelected("hitl")} className="cursor-pointer">
                <polyline points="680,278 815,278 815,292" fill="none" stroke="#4ade80" strokeWidth="2" markerEnd="url(#arr-g)" />
                <rect x="725" y="295" width="180" height="44" rx="6" fill={isActive("hitl") ? "#14532d" : "#1e293b"} stroke="#4ade80" strokeWidth={isActive("hitl") ? 2.5 : 1.5} />
                <text x="815" y="314" textAnchor="middle" fill="#bbf7d0" fontSize="10" fontWeight="bold">Human-in-the-Loop</text>
                <text x="815" y="328" textAnchor="middle" fill="#86efac" fontSize="9">{actionExecuted ? "承認完了・実行済" : "兵站担当官 承認ゲート"}</text>
                <polyline points="725,332 685,332" fill="none" stroke="#4ade80" strokeWidth="2" markerEnd="url(#arr-g)" />
              </g>
              {/* 7. 右下グレー2段：監査ログ */}
              <g onClick={() => setSelected("audit")} className="cursor-pointer">
                <polyline points="582,354 582,382 720,382" fill="none" stroke="#38bdf8" strokeWidth="1.5" markerEnd="url(#arr-b)" />
                <polyline points="582,354 582,412 720,412" fill="none" stroke="#38bdf8" strokeWidth="1.5" markerEnd="url(#arr-b)" />
                <rect x="725" y="368" width="180" height="24" rx="4" fill="#1e293b" stroke={isActive("audit") ? "#38bdf8" : "#64748b"} />
                <text x="815" y="384" textAnchor="middle" fill="#e2e8f0" fontSize="10">タスク起票 (TSK-104)</text>
                <rect x="725" y="398" width="180" height="24" rx="4" fill="#1e293b" stroke={isActive("audit") ? "#38bdf8" : "#64748b"} />
                <text x="815" y="414" textAnchor="middle" fill="#e2e8f0" fontSize="10">改ざん防止 監査ログ記録</text>
              </g>
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-900/60 bg-cyan-950/30 px-3 py-2 text-xs">
            <div>
              <span className="font-bold text-cyan-300">{info.title}：</span>
              <span className="text-slate-200">{info.role}</span>
            </div>
            {info.phase !== undefined && (
              <button onClick={() => setPhase(info.phase!)} className="rounded bg-cyan-600 px-2.5 py-1 font-bold text-slate-950 hover:bg-cyan-500">
                Phase {info.phase} へ移動
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
