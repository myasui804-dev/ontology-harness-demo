"use client";
import React, { useState } from "react";
import { useDemoStore } from "@/store/useDemoStore";
import { PhaseId } from "@/lib/ontology";

type NodeKey = "trigger" | "sources" | "ontology" | "llm" | "harness_down" | "hitl" | "audit";

const NODE_INFO: Record<NodeKey, { title: string; role: string; phase?: PhaseId }> = {
  trigger: {
    title: "業務トリガー / ミッション入力",
    role: "作戦計画 MSN-01 と期限（72h）を起点としてシステムへ投入します。",
    phase: 0,
  },
  sources: {
    title: "異種データソース統合（Phase 0）",
    role: "①装備管理台帳(CSV)・②安全輸送・飛行場規則・③現場整備員の日報をハーネスで注入します。",
    phase: 0,
  },
  ontology: {
    title: "オントロジー関係推論 & 上流ハーネス",
    role: "制約ルール(R-402, R-108)を適用し、数値計算と最適候補(TRN-02)を100%確定させます。",
    phase: 1,
  },
  llm: {
    title: "外部LLM：Gemini / ChatGPT",
    role: "確定済みfactJsonのみを受け取り、ブリーフィング文と実行命令JSONを生成します。",
    phase: 2,
  },
  harness_down: {
    title: "下流ハーネス：6項目バリデーション",
    role: "LLM出力JSONの6項目を上流確定値と完全一致照合し、不一致なら実行をブロックします。",
    phase: 3,
  },
  hitl: {
    title: "Human-in-the-Loop（承認ゲート）",
    role: "ALL PASSを通過した安全な実行命令のみを兵站担当官へ提示し、最終承認を実行します。",
    phase: 3,
  },
  audit: {
    title: "監査ログ記録 & 外部システム連携",
    role: "承認されたタスク(TSK-104)を発行し、改ざん検知ハッシュ付きで監査証跡を永続化します。",
    phase: 3,
  },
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
    <section className="rounded-xl border border-sky-400/40 bg-slate-900/80 p-4 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          <h2 className="text-sm font-bold text-slate-100">
            システムアーキテクチャ・データフロー図（現在フェーズ連動）
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="text-xs text-slate-400 hover:text-cyan-300"
        >
          {open ? "▲ 折りたたむ" : "▼ 展開する"}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          <div className="overflow-x-auto rounded-lg border border-sky-400/30 bg-slate-950 p-2">
            <svg viewBox="0 0 980 430" className="w-full min-w-[760px] h-auto select-none">
              <defs>
                <marker id="arr-b" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
                </marker>
                <marker id="arr-o" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#fb923c" />
                </marker>
                <marker id="arr-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#4ade80" />
                </marker>
              </defs>

              <ellipse
                cx="530"
                cy="82"
                rx="310"
                ry="68"
                fill="#431407"
                fillOpacity="0.45"
                stroke="#f97316"
                strokeWidth={isActive("llm") ? 3 : 1.5}
              />
              <ellipse
                cx="380"
                cy="82"
                rx="145"
                ry="48"
                fill="#7c2d12"
                fillOpacity="0.35"
                stroke="#fb923c"
                strokeDasharray="4 3"
              />
              <text x="695" y="34" fill="#fdba74" fontSize="11" fontWeight="bold">
                外部LLM領域（非決定論）
              </text>

              <rect
                x="250"
                y="175"
                width="510"
                height="195"
                rx="8"
                fill="#082f49"
                fillOpacity="0.4"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <text x="264" y="195" fill="#7dd3fc" fontSize="11" fontWeight="bold">
                決定論ハーネス &amp; オントロジー基盤（100%確定処理）
              </text>

              <g onClick={() => setSelected("trigger")} className="cursor-pointer">
                <rect x="18" y="65" width="115" height="36" rx="6" fill="#14532d" stroke="#4ade80" strokeWidth="2" />
                <text x="75" y="87" textAnchor="middle" fill="#bbf7d0" fontSize="11" fontWeight="bold">
                  作戦入力 MSN-01
                </text>
              </g>
              <line x1="133" y1="83" x2="242" y2="83" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />

              <g onClick={() => setSelected("llm")} className="cursor-pointer">
                <rect
                  x="248"
                  y="63"
                  width="112"
                  height="38"
                  rx="6"
                  fill="#9a3412"
                  stroke="#fb923c"
                  strokeWidth={isActive("llm") ? 2.5 : 1.5}
                />
                <text x="304" y="80" textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="bold">
                  プロンプト構築
                </text>
                <text x="304" y="93" textAnchor="middle" fill="#fed7aa" fontSize="9">
                  factJson注入
                </text>
                <line x1="360" y1="82" x2="395" y2="82" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
                <rect
                  x="400"
                  y="63"
                  width="115"
                  height="38"
                  rx="6"
                  fill="#9a3412"
                  stroke="#fb923c"
                  strokeWidth={isActive("llm") ? 2.5 : 1.5}
                />
                <text x="457" y="80" textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="bold">
                  外部LLM推論
                </text>
                <text x="457" y="93" textAnchor="middle" fill="#fed7aa" fontSize="9">
                  Gemini / GPT
                </text>
              </g>

              <g onClick={() => setSelected("llm")} className="cursor-pointer">
                <line x1="515" y1="76" x2="555" y2="62" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
                <line x1="515" y1="88" x2="555" y2="102" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
                <rect x="560" y="42" width="185" height="32" rx="4" fill="#7c2d12" stroke="#fdba74" />
                <text x="652" y="62" textAnchor="middle" fill="#ffedd5" fontSize="10">
                  人間向けブリーフィング文
                </text>
                <rect x="560" y="86" width="185" height="32" rx="4" fill="#7c2d12" stroke="#fdba74" />
                <text x="652" y="106" textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="bold">
                  構造化実行命令 JSON (6項目)
                </text>
              </g>

              <line x1="304" y1="101" x2="304" y2="205" stroke="#fb923c" strokeWidth="2" markerEnd="url(#arr-o)" />
              <line x1="625" y1="118" x2="625" y2="205" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
              <line x1="665" y1="74" x2="665" y2="205" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />

              <g onClick={() => setSelected("sources")} className="cursor-pointer">
                {[215, 272, 329].map((y, idx) => (
                  <g key={y}>
                    <line x1="134" y1={y} x2="152" y2={y} stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
                    <ellipse
                      cx="72"
                      cy={y}
                      rx="62"
                      ry="16"
                      fill="#0c4a6e"
                      stroke={isActive("sources") ? "#22d3ee" : "#38bdf8"}
                      strokeWidth={isActive("sources") ? 2.5 : 1.8}
                    />
                    <text x="72" y={y + 3.5} textAnchor="middle" fill="#f0f9ff" fontSize="9" fontWeight="bold">
                      {["①装備管理台帳(CSV)", "②安全輸送・飛行場規則", "③現場整備員の日報"][idx]}
                    </text>
                  </g>
                ))}
                <rect
                  x="154"
                  y="198"
                  width="70"
                  height="148"
                  rx="6"
                  fill="#0369a1"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <text x="189" y="266" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="bold">
                  <tspan x="189" dy="0">ハーネスで</tspan>
                  <tspan x="189" dy="18">データ注入</tspan>
                </text>
                <line x1="224" y1="272" x2="258" y2="272" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
              </g>

              <g onClick={() => setSelected("ontology")} className="cursor-pointer">
                <rect
                  x="265"
                  y="210"
                  width="225"
                  height="125"
                  rx="4"
                  fill="#0c4a6e"
                  stroke={isActive("ontology") ? "#22d3ee" : "#38bdf8"}
                  strokeWidth={isActive("ontology") ? 3 : 1.8}
                />
                <rect x="277" y="242" width="95" height="75" rx="4" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="324" y="275" textAnchor="middle" fill="#f0f9ff" fontSize="10" fontWeight="bold">
                  オントロジー
                </text>
                <text x="324" y="290" textAnchor="middle" fill="#bae6fd" fontSize="9">
                  関係推論・ルール
                </text>
                <rect x="383" y="242" width="95" height="75" rx="4" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="430" y="275" textAnchor="middle" fill="#f0f9ff" fontSize="10" fontWeight="bold">
                  上流ハーネス
                </text>
                <text x="430" y="290" textAnchor="middle" fill="#bae6fd" fontSize="9">
                  数値確定・TRN-02
                </text>
              </g>

              <line
                x1="490"
                y1="265"
                x2="540"
                y2="225"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                markerEnd="url(#arr-b)"
              />

              <g onClick={() => setSelected("harness_down")} className="cursor-pointer">
                <rect x="545" y="208" width="195" height="34" rx="5" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="642" y="229" textAnchor="middle" fill="#f0f9ff" fontSize="10">
                  ① 確定factJson &amp; 応答受信
                </text>
                <line x1="642" y1="242" x2="642" y2="256" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arr-b)" />
                <rect
                  x="545"
                  y="260"
                  width="195"
                  height="36"
                  rx="5"
                  fill={isActive("harness_down") ? "#065f46" : "#0369a1"}
                  stroke={isActive("harness_down") ? "#34d399" : "#38bdf8"}
                  strokeWidth="2"
                />
                <text x="642" y="282" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="bold">
                  ② 6項目機械的バリデーション
                </text>
                <rect x="545" y="318" width="195" height="36" rx="5" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="642" y="340" textAnchor="middle" fill="#f0f9ff" fontSize="10">
                  ③ 承認済アクション実行
                </text>
              </g>

              <g onClick={() => setSelected("hitl")} className="cursor-pointer">
                <polyline
                  points="740,278 875,278 875,292"
                  fill="none"
                  stroke="#4ade80"
                  strokeWidth="2"
                  markerEnd="url(#arr-g)"
                />
                <rect
                  x="785"
                  y="295"
                  width="180"
                  height="44"
                  rx="6"
                  fill={isActive("hitl") ? "#14532d" : "#1e293b"}
                  stroke="#4ade80"
                  strokeWidth={isActive("hitl") ? 2.5 : 1.5}
                />
                <text x="875" y="314" textAnchor="middle" fill="#bbf7d0" fontSize="10" fontWeight="bold">
                  Human-in-the-Loop
                </text>
                <text x="875" y="328" textAnchor="middle" fill="#86efac" fontSize="9">
                  {actionExecuted ? "承認完了・実行済" : "兵站担当官 承認ゲート"}
                </text>
                <polyline
                  points="785,332 745,332"
                  fill="none"
                  stroke="#4ade80"
                  strokeWidth="2"
                  markerEnd="url(#arr-g)"
                />
              </g>

              <g onClick={() => setSelected("audit")} className="cursor-pointer">
                <polyline
                  points="642,354 642,382 780,382"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  markerEnd="url(#arr-b)"
                />
                <polyline
                  points="642,354 642,412 780,412"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  markerEnd="url(#arr-b)"
                />
                <rect
                  x="785"
                  y="368"
                  width="180"
                  height="24"
                  rx="4"
                  fill="#1e293b"
                  stroke={isActive("audit") ? "#22d3ee" : "#38bdf8"}
                  strokeWidth="1.5"
                />
                <text x="875" y="384" textAnchor="middle" fill="#e2e8f0" fontSize="10">
                  タスク起票 (TSK-104)
                </text>
                <rect
                  x="785"
                  y="398"
                  width="180"
                  height="24"
                  rx="4"
                  fill="#1e293b"
                  stroke={isActive("audit") ? "#22d3ee" : "#38bdf8"}
                  strokeWidth="1.5"
                />
                <text x="875" y="414" textAnchor="middle" fill="#e2e8f0" fontSize="10">
                  改ざん防止 監査ログ記録
                </text>
              </g>
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-900/60 bg-cyan-950/30 px-3 py-2 text-xs">
            <div>
              <span className="font-bold text-cyan-300">{info.title}：</span>
              <span className="text-slate-200">{info.role}</span>
            </div>
            {info.phase !== undefined && (
              <button
                type="button"
                onClick={() => setPhase(info.phase!)}
                className="rounded bg-cyan-600 px-2.5 py-1 font-bold text-slate-950 hover:bg-cyan-500"
              >
                Phase {info.phase} へ移動
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
