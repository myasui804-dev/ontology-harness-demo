"use client";

import React from "react";
import { PhaseId } from "@/lib/ontology";
import { useDemoStore } from "@/store/useDemoStore";

/**
 * 画面上部のフェーズタブ横に常時表示する、文字情報を省いたデフォルメ版アーキテクチャ図。
 * 現在のフェーズ（phase）および実行完了状態（actionExecuted）に応じて該当領域をハイライトし、
 * 各ブロックのクリックで該当フェーズへ直接移動できる。
 */
export function MiniArchitectureFlow() {
  const phase = useDemoStore((s) => s.phase);
  const actionExecuted = useDemoStore((s) => s.actionExecuted);
  const setPhase = useDemoStore((s) => s.setPhase);

  const isPhase0 = phase === 0;
  const isPhase1 = phase === 1;
  const isPhase2 = phase === 2;
  const isPhase3 = phase === 3;

  // 各ノード群のアクティブ判定（現在フェーズと連動）
  const activeTrigger = isPhase0;
  const activeSources = isPhase0;
  const activeOntology = isPhase1 || isPhase2;
  const activeLlm = isPhase2;
  const activeDownstream = isPhase3;
  const activeHitl = isPhase3;
  const activeAudit = actionExecuted;

  const handleSelect = (target: PhaseId) => {
    setPhase(target);
  };

  return (
    <div
      className="rounded-lg border border-sky-400/35 bg-[#040a16] px-2 py-1.5 shadow-[0_0_18px_rgba(56,189,248,0.12)]"
      aria-label="システムアーキテクチャ連動ミニ図"
    >
      <svg
        viewBox="0 0 460 202"
        role="img"
        aria-label="現在フェーズに連動するアーキテクチャ・データフロー概要図"
        className="h-[82px] w-[188px] select-none lg:h-[90px] lg:w-[208px]"
      >
        <defs>
          <marker id="mini-arr-b" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
          </marker>
          <marker id="mini-arr-c" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#22d3ee" />
          </marker>
          <marker id="mini-arr-o" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#fb923c" />
          </marker>
          <marker id="mini-arr-g" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#4ade80" />
          </marker>
          <filter id="mini-glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#22d3ee" floodOpacity="0.75" />
          </filter>
          <filter id="mini-glow-orange" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#fb923c" floodOpacity="0.75" />
          </filter>
          <filter id="mini-glow-green" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#4ade80" floodOpacity="0.75" />
          </filter>
        </defs>

        {/* 1. 左上：作戦入力トリガー（緑角丸四角） */}
        <g
          onClick={() => handleSelect(0)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeTrigger ? 1 : 0.45}
          filter={activeTrigger ? "url(#mini-glow-green)" : undefined}
        >
          <title>Phase 0: 作戦入力・データ注入へ</title>
          <rect
            x="10"
            y="28"
            width="54"
            height="20"
            rx="4"
            fill="#1e462a"
            stroke="#4ade80"
            strokeWidth={activeTrigger ? 2 : 1.2}
          />
          <line x1="22" y1="38" x2="52" y2="38" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        </g>
        <line
          x1="64"
          y1="38"
          x2="110"
          y2="38"
          stroke={activeTrigger || activeLlm ? "#38bdf8" : "#1e3a5f"}
          strokeWidth="1.8"
          markerEnd="url(#mini-arr-b)"
          opacity={activeTrigger || activeLlm ? 1 : 0.45}
        />

        {/* 2. 上段：外部LLM領域（オレンジ楕円＆ノード群） */}
        <g
          onClick={() => handleSelect(2)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeLlm ? 1 : isPhase3 ? 0.65 : 0.4}
          filter={activeLlm ? "url(#mini-glow-orange)" : undefined}
        >
          <title>Phase 2: What-if &amp; 外部LLM比較へ</title>
          <ellipse
            cx="248"
            cy="38"
            rx="144"
            ry="33"
            fill="#431407"
            fillOpacity="0.55"
            stroke="#f97316"
            strokeWidth={activeLlm ? 2 : 1.2}
          />
          <ellipse
            cx="175"
            cy="38"
            rx="68"
            ry="24"
            fill="#7c2d12"
            fillOpacity="0.35"
            stroke="#fb923c"
            strokeWidth="1"
            strokeDasharray="3 2"
          />

          {/* プロンプト構築 */}
          <rect
            x="112"
            y="28"
            width="52"
            height="20"
            rx="4"
            fill="#b45309"
            stroke="#fb923c"
            strokeWidth={activeLlm ? 1.8 : 1.1}
          />
          <line x1="124" y1="38" x2="152" y2="38" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />

          <line x1="164" y1="38" x2="180" y2="38" stroke="#fb923c" strokeWidth="1.8" markerEnd="url(#mini-arr-o)" />

          {/* 外部LLM推論 */}
          <rect
            x="184"
            y="28"
            width="52"
            height="20"
            rx="4"
            fill="#b45309"
            stroke="#fb923c"
            strokeWidth={activeLlm ? 1.8 : 1.1}
          />
          <line x1="196" y1="38" x2="224" y2="38" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />

          {/* 分岐矢印 */}
          <line x1="236" y1="35" x2="253" y2="25" stroke="#fb923c" strokeWidth="1.6" markerEnd="url(#mini-arr-o)" />
          <line x1="236" y1="41" x2="253" y2="50" stroke="#fb923c" strokeWidth="1.6" markerEnd="url(#mini-arr-o)" />

          {/* 出力2段 */}
          <rect x="257" y="16" width="90" height="16" rx="3.5" fill="#c25914" stroke="#fdba74" strokeWidth="1.2" />
          <line x1="274" y1="24" x2="330" y2="24" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />

          <rect x="257" y="39" width="90" height="16" rx="3.5" fill="#c25914" stroke="#fdba74" strokeWidth="1.2" />
          <line x1="272" y1="47" x2="306" y2="47" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
          <line x1="312" y1="47" x2="334" y2="47" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* 上段 ↔ 下段の接続矢印 */}
        <line
          x1="138"
          y1="48"
          x2="138"
          y2="92"
          stroke="#fb923c"
          strokeWidth="1.6"
          markerEnd="url(#mini-arr-o)"
          opacity={activeLlm || activeOntology ? 1 : 0.35}
        />
        <line
          x1="286"
          y1="55"
          x2="286"
          y2="90"
          stroke={isPhase3 ? "#22d3ee" : "#38bdf8"}
          strokeWidth={isPhase3 ? 2 : 1.5}
          markerEnd={isPhase3 ? "url(#mini-arr-c)" : "url(#mini-arr-b)"}
          opacity={isPhase3 || activeLlm ? 1 : 0.35}
        />
        <line
          x1="314"
          y1="32"
          x2="314"
          y2="90"
          stroke={isPhase3 ? "#22d3ee" : "#38bdf8"}
          strokeWidth={isPhase3 ? 2 : 1.5}
          markerEnd={isPhase3 ? "url(#mini-arr-c)" : "url(#mini-arr-b)"}
          opacity={isPhase3 || activeLlm ? 1 : 0.35}
        />

        {/* 3. 下段左：異種データソース3楕円 + ハーネス注入縦長ボックス（Phase 0） */}
        <g
          onClick={() => handleSelect(0)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeSources ? 1 : 0.42}
          filter={activeSources ? "url(#mini-glow-cyan)" : undefined}
        >
          <title>Phase 0: データ注入へ</title>
          {[98, 128, 158].map((y) => (
            <g key={y}>
              <ellipse
                cx="35"
                cy={y}
                rx="27"
                ry="9"
                fill="#163c75"
                stroke={activeSources ? "#22d3ee" : "#38bdf8"}
                strokeWidth={activeSources ? 2 : 1.3}
              />
              <line x1="21" y1={y} x2="49" y2={y} stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" />
              <line
                x1="62"
                y1={y}
                x2="74"
                y2={y}
                stroke={activeSources ? "#22d3ee" : "#38bdf8"}
                strokeWidth="1.6"
                markerEnd={activeSources ? "url(#mini-arr-c)" : "url(#mini-arr-b)"}
              />
            </g>
          ))}

          {/* 縦長ハーネス注入ボックス（ドット表現） */}
          <rect
            x="77"
            y="84"
            width="23"
            height="88"
            rx="4"
            fill="#1d5aa6"
            stroke={activeSources ? "#22d3ee" : "#38bdf8"}
            strokeWidth={activeSources ? 2 : 1.4}
          />
          {[100, 114, 128, 142, 156].map((dotY) => (
            <circle
              key={dotY}
              cx="88.5"
              cy={dotY}
              r="2"
              fill={activeSources ? "#e0f2fe" : "#93c5fd"}
            />
          ))}
          <line
            x1="100"
            y1="128"
            x2="120"
            y2="128"
            stroke={activeSources || isPhase1 ? "#22d3ee" : "#38bdf8"}
            strokeWidth="1.8"
            markerEnd={activeSources || isPhase1 ? "url(#mini-arr-c)" : "url(#mini-arr-b)"}
          />
        </g>

        {/* 4. 下段中央外枠：決定論ハーネス & オントロジー基盤 */}
        <rect
          x="114"
          y="78"
          width="244"
          height="100"
          rx="6"
          fill="#082f49"
          fillOpacity="0.45"
          stroke={activeOntology || activeDownstream ? "#38bdf8" : "#1e40af"}
          strokeWidth={activeOntology || activeDownstream ? 1.8 : 1.2}
          opacity={activeOntology || activeDownstream ? 1 : 0.55}
        />

        {/* 4a. オントロジー & 上流ハーネス（Phase 1-2） */}
        <g
          onClick={() => handleSelect(1)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeOntology ? 1 : 0.42}
          filter={activeOntology ? "url(#mini-glow-cyan)" : undefined}
        >
          <title>Phase 1: 連鎖リスク検知・オントロジー推論へ</title>
          <rect
            x="122"
            y="95"
            width="110"
            height="68"
            rx="4"
            fill="#2b7a8c"
            fillOpacity="0.75"
            stroke={activeOntology ? "#22d3ee" : "#67e8f9"}
            strokeWidth={activeOntology ? 2 : 1.2}
          />
          <rect x="128" y="109" width="46" height="42" rx="3" fill="#2563eb" stroke="#60a5fa" strokeWidth="1.2" />
          <line x1="138" y1="126" x2="164" y2="126" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          <line x1="141" y1="135" x2="161" y2="135" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />

          <rect x="180" y="109" width="46" height="42" rx="3" fill="#2563eb" stroke="#60a5fa" strokeWidth="1.2" />
          <line x1="190" y1="126" x2="216" y2="126" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          <line x1="193" y1="135" x2="213" y2="135" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* 点線矢印（オントロジー → 下流ハーネス） */}
        <line
          x1="232"
          y1="125"
          x2="252"
          y2="105"
          stroke="#38bdf8"
          strokeWidth="1.4"
          strokeDasharray="3 2"
          markerEnd="url(#mini-arr-b)"
          opacity={activeOntology || activeDownstream ? 0.95 : 0.35}
        />

        {/* 4b. 下流ハーネス 3段（Phase 3） */}
        <g
          onClick={() => handleSelect(3)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeDownstream ? 1 : 0.42}
          filter={activeDownstream ? "url(#mini-glow-cyan)" : undefined}
        >
          <title>Phase 3: 根拠検証 &amp; 承認実行へ</title>
          <rect x="255" y="94" width="94" height="18" rx="4" fill="#7dd3fc" stroke="#bae6fd" strokeWidth="1.2" />
          <line x1="278" y1="103" x2="326" y2="103" stroke="#475569" strokeWidth="2" strokeLinecap="round" />

          {/* 1段目→2段目の三角矢印 */}
          <polygon points="298,113 306,113 302,119" fill="#38bdf8" />

          <rect
            x="255"
            y="120"
            width="94"
            height="18"
            rx="4"
            fill={activeDownstream ? "#38bdf8" : "#7dd3fc"}
            stroke={activeDownstream ? "#22d3ee" : "#bae6fd"}
            strokeWidth={activeDownstream ? 1.8 : 1.2}
          />
          <line x1="278" y1="129" x2="326" y2="129" stroke="#334155" strokeWidth="2" strokeLinecap="round" />

          <rect x="255" y="146" width="94" height="18" rx="4" fill="#7dd3fc" stroke="#bae6fd" strokeWidth="1.2" />
          <line x1="278" y1="155" x2="326" y2="155" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* 5. 右中央：Human-in-the-Loop（緑箱） */}
        <g
          onClick={() => handleSelect(3)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeHitl ? 1 : 0.42}
          filter={activeHitl ? "url(#mini-glow-green)" : undefined}
        >
          <title>Phase 3: Human-in-the-Loop 承認ゲートへ</title>
          <polyline
            points="349,129 412,129 412,135"
            fill="none"
            stroke="#4ade80"
            strokeWidth={activeHitl ? 2 : 1.4}
            markerEnd="url(#mini-arr-g)"
          />
          <rect
            x="368"
            y="136"
            width="82"
            height="24"
            rx="4"
            fill={actionExecuted ? "#15803d" : "#1e462a"}
            stroke="#4ade80"
            strokeWidth={activeHitl ? 2 : 1.2}
          />
          <circle cx="409" cy="143.5" r="1.3" fill="#bbf7d0" />
          <line x1="395" y1="152" x2="423" y2="152" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          <polyline
            points="368,155 352,155"
            fill="none"
            stroke="#4ade80"
            strokeWidth={activeHitl ? 2 : 1.4}
            markerEnd="url(#mini-arr-g)"
          />
        </g>

        {/* 6. 右下：監査ログ2段（承認・実行完了で点灯） */}
        <g
          onClick={() => handleSelect(3)}
          className="cursor-pointer transition-opacity duration-200"
          opacity={activeAudit ? 1 : activeDownstream ? 0.65 : 0.4}
          filter={activeAudit ? "url(#mini-glow-cyan)" : undefined}
        >
          <title>Phase 3: タスク起票 &amp; 監査ログ</title>
          <polyline
            points="302,164 302,175 365,175"
            fill="none"
            stroke={activeAudit ? "#22d3ee" : "#38bdf8"}
            strokeWidth="1.4"
            markerEnd={activeAudit ? "url(#mini-arr-c)" : "url(#mini-arr-b)"}
          />
          <polyline
            points="302,164 302,191 365,191"
            fill="none"
            stroke={activeAudit ? "#22d3ee" : "#38bdf8"}
            strokeWidth="1.4"
            markerEnd={activeAudit ? "url(#mini-arr-c)" : "url(#mini-arr-b)"}
          />
          <rect
            x="368"
            y="168"
            width="82"
            height="13"
            rx="3"
            fill="#273449"
            stroke={activeAudit ? "#22d3ee" : "#64748b"}
            strokeWidth={activeAudit ? 1.6 : 1}
          />
          <line x1="392" y1="174.5" x2="426" y2="174.5" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" />

          <rect
            x="368"
            y="184"
            width="82"
            height="13"
            rx="3"
            fill="#273449"
            stroke={activeAudit ? "#22d3ee" : "#64748b"}
            strokeWidth={activeAudit ? 1.6 : 1}
          />
          <line x1="392" y1="190.5" x2="426" y2="190.5" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
