"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Layers, X } from "lucide-react";

interface SystemArchitectureModalProps {
  open: boolean;
  onClose: () => void;
}

export function SystemArchitectureModal({
  open,
  onClose,
}: SystemArchitectureModalProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ontology-harness-architecture.svg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arch-modal-title"
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-slate-400 bg-white text-slate-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-300 bg-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-sky-500 bg-sky-100 text-sky-800">
              <Layers className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h3
                id="arch-modal-title"
                className="text-sm font-bold text-slate-900 sm:text-base"
              >
                オントロジー＋ハーネス システム構造図（ソースファイル対応マッピング）
              </h3>
              <p className="text-[11px] text-slate-600">
                アーキテクチャ概念構成と本デモアプリの実装ファイル・主要関数の対応図
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-sky-600 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 transition-colors hover:bg-sky-100"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>SVG図面を保存</span>
            </button>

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

        {/* SVG Diagram Container */}
        <div className="flex-1 overflow-auto bg-white p-4">
          <div className="mx-auto min-w-[960px] max-w-[1160px] rounded-xl border-2 border-slate-300 bg-white p-2 shadow-inner">
            <svg
              ref={svgRef}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1160 680"
              className="h-auto w-full select-none"
              style={{
                fontFamily:
                  '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif',
              }}
              role="img"
              aria-label="オントロジー＋ハーネス システム構造図"
            >
              <defs>
                {/* Drop Shadow */}
                <filter id="card-shadow" x="-5%" y="-5%" width="110%" height="115%">
                  <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.16" />
                </filter>

                {/* Arrowheads */}
                <marker id="arrow-blue" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto">
                  <path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill="#2563eb" />
                </marker>
                <marker id="arrow-orange" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto">
                  <path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill="#ea580c" />
                </marker>
                <marker id="arrow-blue-dashed" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 1 2 L 10 6 L 1 10" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" />
                </marker>

                {/* Gradients matching slide palette */}
                <linearGradient id="grad-green" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ecfccb" />
                  <stop offset="100%" stopColor="#bef264" />
                </linearGradient>
                <linearGradient id="grad-orange" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffedd5" />
                  <stop offset="100%" stopColor="#fdba74" />
                </linearGradient>
                <linearGradient id="grad-blue-box" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#eff6ff" />
                  <stop offset="100%" stopColor="#bfdbfe" />
                </linearGradient>
                <linearGradient id="grad-gray" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
              </defs>

              {/* White Canvas Background */}
              <rect width="1160" height="680" fill="#ffffff" />

              {/* Title */}
              <text x="24" y="34" fontSize="21" fontWeight="bold" fill="#0f172a">
                オントロジー＋ハーネスのシステム構造図（実装ファイル対応）
              </text>

              {/* Top Banner Badges: AIの課題 & 素のLLMのリスク */}
              <g filter="url(#card-shadow)">
                <rect x="28" y="50" width="215" height="36" fill="#0284c7" />
                <text x="135" y="74" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#ffffff">
                  AIの課題
                </text>

                <rect x="253" y="50" width="215" height="36" fill="#9a3412" />
                <text x="360" y="74" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#ffffff">
                  素のLLMのリスク
                </text>
              </g>

              {/* ============================================================
                  1. AI AGENT LARGE OVAL & INNER LLM OVAL (TOP)
                 ============================================================ */}
              <ellipse
                cx="535"
                cy="152"
                rx="360"
                ry="82"
                fill="#fff7ed"
                stroke="#f97316"
                strokeWidth="2"
              />
              <text x="485" y="96" fontSize="17" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                AIエージェント
              </text>
              <text x="735" y="95" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#9a3412">
                src/app/api/analyze/route.ts
              </text>

              {/* Inner LLM Oval */}
              <ellipse
                cx="372"
                cy="148"
                rx="185"
                ry="44"
                fill="#ffedd5"
                stroke="#fb923c"
                strokeWidth="1.8"
              />
              <text x="372" y="121" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                LLM（gemini-3.5-flash-lite / Mock）
              </text>

              {/* 人の要望 (Left Green Box) */}
              <g filter="url(#card-shadow)">
                <rect x="24" y="132" width="128" height="44" rx="6" fill="url(#grad-green)" stroke="#65a30d" strokeWidth="1.8" />
                <text x="88" y="152" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1a2e05">
                  人の要望
                </text>
                <text x="88" y="168" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#365314">
                  HeaderBar.tsx
                </text>
              </g>

              {/* プロンプト作成 */}
              <g filter="url(#card-shadow)">
                <rect x="210" y="132" width="124" height="44" rx="6" fill="url(#grad-orange)" stroke="#ea580c" strokeWidth="1.8" />
                <text x="272" y="151" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  プロンプト作成
                </text>
                <text x="272" y="167" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#7c2d12">
                  buildHarnessPrompt()
                </text>
              </g>

              {/* 候補の選択し、JSON等に変換 */}
              <g filter="url(#card-shadow)">
                <rect x="394" y="130" width="142" height="48" rx="6" fill="url(#grad-orange)" stroke="#ea580c" strokeWidth="1.8" />
                <text x="465" y="148" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  候補の選択し、
                </text>
                <text x="465" y="163" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  JSON等に変換
                </text>
                <text x="465" y="175" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#7c2d12">
                  Phase2ComparisonView
                </text>
              </g>

              {/* 計画オブジェクトの候補 (3D-like Orange Box) */}
              <g filter="url(#card-shadow)">
                <rect x="598" y="114" width="232" height="36" fill="url(#grad-orange)" stroke="#ea580c" strokeWidth="1.8" />
                <polygon points="830,114 837,108 837,144 830,150" fill="#fb923c" stroke="#ea580c" strokeWidth="1.5" />
                <polygon points="598,114 605,108 837,108 830,114" fill="#fed7aa" stroke="#ea580c" strokeWidth="1.5" />
                <text x="714" y="132" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  計画オブジェクトの候補
                </text>
                <text x="714" y="145" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#7c2d12">
                  TRN-01 / TRN-02 比較案
                </text>
              </g>

              {/* ツールオブジェクトの候補 (3D-like Orange Box) */}
              <g filter="url(#card-shadow)">
                <rect x="598" y="166" width="232" height="36" fill="url(#grad-orange)" stroke="#ea580c" strokeWidth="1.8" />
                <polygon points="830,166 837,160 837,196 830,202" fill="#fb923c" stroke="#ea580c" strokeWidth="1.5" />
                <polygon points="598,166 605,160 837,160 830,166" fill="#fed7aa" stroke="#ea580c" strokeWidth="1.5" />
                <text x="714" y="184" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  ツールオブジェクトの候補
                </text>
                <text x="714" y="197" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#7c2d12">
                  TSK-104 緊急融通タスク
                </text>
              </g>

              {/* Source tag for Prompts */}
              <text x="905" y="135" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill="#475569">
                該当ファイル:
              </text>
              <text x="905" y="151" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill="#9a3412">
                • src/lib/ontology.ts
              </text>
              <text x="905" y="167" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill="#9a3412">
                • src/app/api/analyze/route.ts
              </text>
              <text x="905" y="183" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill="#9a3412">
                • Phase2ComparisonView.tsx
              </text>

              {/* ============================================================
                  2. HARNESS MAIN CONTAINER (CENTER BLUE RECTANGLE)
                 ============================================================ */}
              <rect
                x="212"
                y="268"
                width="646"
                height="278"
                fill="#dbeafe"
                fillOpacity="0.65"
                stroke="#3b82f6"
                strokeWidth="2.2"
              />
              <text x="535" y="295" fontSize="18" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                ハーネス
              </text>
              <text x="735" y="293" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">
                src/lib/ontology.ts | useDemoStore.ts
              </text>

              {/* ============================================================
                  3. LEFT EXTERNAL DATA SOURCES & AI-FDE
                 ============================================================ */}
              {/* Cylinder 1: システムAのDB */}
              <g filter="url(#card-shadow)">
                <path d="M 18 334 L 18 370 A 56 9 0 0 0 130 370 L 130 334 Z" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.8" />
                <ellipse cx="74" cy="334" rx="56" ry="9" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.8" />
                <text x="74" y="355" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  システムAのDB
                </text>
                <text x="74" y="369" fontSize="9.5" fontFamily="monospace" textAnchor="middle" fill="#334155">
                  装備管理台帳CSV
                </text>
              </g>

              {/* Cylinder 2: システムBのDB */}
              <g filter="url(#card-shadow)">
                <path d="M 18 398 L 18 434 A 56 9 0 0 0 130 434 L 130 398 Z" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.8" />
                <ellipse cx="74" cy="398" rx="56" ry="9" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.8" />
                <text x="74" y="419" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  システムBのDB
                </text>
                <text x="74" y="433" fontSize="9.5" fontFamily="monospace" textAnchor="middle" fill="#334155">
                  安全輸送規定(+24h)
                </text>
              </g>

              {/* Cylinder 3: 非構造化データ */}
              <g filter="url(#card-shadow)">
                <path d="M 18 462 L 18 498 A 56 9 0 0 0 130 498 L 130 462 Z" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.8" />
                <ellipse cx="74" cy="462" rx="56" ry="9" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.8" />
                <text x="74" y="483" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  非構造化データ
                </text>
                <text x="74" y="497" fontSize="9.5" fontFamily="monospace" textAnchor="middle" fill="#334155">
                  現場整備員 日報
                </text>
              </g>

              {/* Vertical Bar: AI - FDE */}
              <g filter="url(#card-shadow)">
                <rect x="154" y="324" width="32" height="184" rx="5" fill="url(#grad-gray)" stroke="#475569" strokeWidth="1.8" />
                <text x="170" y="366" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">A</text>
                <text x="170" y="384" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">I</text>
                <text x="170" y="402" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">｜</text>
                <text x="170" y="422" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">F</text>
                <text x="170" y="440" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">D</text>
                <text x="170" y="458" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">E</text>
              </g>

              <text x="20" y="528" fontSize="11.5" fontWeight="bold" fill="#0f172a">
                オントロジー変換・スキーマ検証
              </text>
              <text x="20" y="544" fontSize="10" fontFamily="monospace" fontWeight="bold" fill="#0369a1">
                Phase0Ingestion.tsx
              </text>
              <text x="20" y="558" fontSize="10" fontFamily="monospace" fontWeight="bold" fill="#0369a1">
                UmlClassDiagramModal.tsx
              </text>

              {/* ============================================================
                  4. INSIDE HARNESS LEFT: ONTOLOGY DB (3D CUBE BOX)
                 ============================================================ */}
              <g filter="url(#card-shadow)">
                {/* 3D Ontology DB Box */}
                <rect x="242" y="324" width="244" height="154" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
                <polygon points="486,324 502,310 502,464 486,478" fill="#93c5fd" stroke="#2563eb" strokeWidth="1.8" />
                <polygon points="242,324 258,310 502,310 486,324" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />

                <text x="364" y="352" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  オントロジーDB
                </text>
                <text x="364" y="368" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">
                  getInitialOntologyState() / useDemoStore.ts
                </text>

                {/* Inner Cube 1: 計画オブジェクト */}
                <rect x="256" y="384" width="100" height="58" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.6" />
                <polygon points="356,384 363,377 363,435 356,442" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.4" />
                <polygon points="256,384 263,377 363,377 356,384" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.4" />
                <text x="306" y="405" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  計画オブ
                </text>
                <text x="306" y="420" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  ジェクト
                </text>
                <text x="306" y="435" fontSize="8.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1e40af">
                  MSN/AST/PRT
                </text>

                {/* Inner Cube 2: ツールオブジェクト */}
                <rect x="376" y="384" width="100" height="58" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.6" />
                <polygon points="476,384 483,377 483,435 476,442" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.4" />
                <polygon points="376,384 383,377 483,377 476,384" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.4" />
                <text x="426" y="405" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  ツールオブ
                </text>
                <text x="426" y="420" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  ジェクト
                </text>
                <text x="426" y="435" fontSize="8.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1e40af">
                  DEP/TRN/TSK
                </text>

                <text x="364" y="466" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  プロパティとして実行条件・制約を記述
                </text>
              </g>

              {/* ============================================================
                  5. INSIDE HARNESS RIGHT: DETERMINISTIC STEPS
                 ============================================================ */}
              {/* Step 1: 決定論的な実行条件判定 */}
              <g filter="url(#card-shadow)">
                <rect x="572" y="312" width="256" height="52" rx="7" fill="url(#grad-blue-box)" stroke="#2563eb" strokeWidth="2" />
                <text x="700" y="334" fontSize="14.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  決定論的な実行条件判定
                </text>
                <text x="700" y="352" fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">
                  evaluateOntology() [ontology.ts]
                </text>
              </g>

              {/* Step 2: 人による判断の要請 */}
              <g filter="url(#card-shadow)">
                <rect x="572" y="396" width="256" height="50" rx="7" fill="url(#grad-blue-box)" stroke="#2563eb" strokeWidth="2" />
                <text x="700" y="418" fontSize="14.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  人による判断の要請
                </text>
                <text x="700" y="435" fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">
                  Phase3VerificationView.tsx
                </text>
              </g>

              {/* Step 3: ツールの実行指示 */}
              <g filter="url(#card-shadow)">
                <rect x="572" y="478" width="256" height="50" rx="7" fill="url(#grad-blue-box)" stroke="#2563eb" strokeWidth="2" />
                <text x="700" y="500" fontSize="14.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  ツールの実行指示
                </text>
                <text x="700" y="517" fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">
                  approveAndExecuteAction()
                </text>
              </g>

              {/* ============================================================
                  6. RIGHT SIDE: LOGIC BADGE, HUMAN APPROVAL & EXECUTION OUTPUTS
                 ============================================================ */}
              {/* Blue Badge: 決定論的ロジック */}
              <g filter="url(#card-shadow)">
                <rect x="886" y="318" width="236" height="38" fill="#0284c7" />
                <text x="1004" y="343" fontSize="16.5" fontWeight="bold" textAnchor="middle" fill="#ffffff">
                  決定論的ロジック
                </text>
              </g>

              {/* Green Box: 人による判断（承認） */}
              <g filter="url(#card-shadow)">
                <rect x="898" y="428" width="226" height="52" rx="7" fill="url(#grad-green)" stroke="#65a30d" strokeWidth="2" />
                <text x="1011" y="451" fontSize="14.5" fontWeight="bold" textAnchor="middle" fill="#1a2e05">
                  人による判断（承認）
                </text>
                <text x="1011" y="468" fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#365314">
                  Phase3VerificationView.tsx
                </text>
              </g>

              {/* Gray Box 1: ツールの実行 */}
              <g filter="url(#card-shadow)">
                <rect x="898" y="544" width="226" height="48" rx="7" fill="url(#grad-gray)" stroke="#475569" strokeWidth="2" />
                <text x="1011" y="566" fontSize="14.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  ツールの実行
                </text>
                <text x="1011" y="582" fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#334155">
                  TSK-104 緊急融通起票
                </text>
              </g>

              {/* Gray Box 2: データの更新 */}
              <g filter="url(#card-shadow)">
                <rect x="898" y="606" width="226" height="48" rx="7" fill="url(#grad-gray)" stroke="#475569" strokeWidth="2" />
                <text x="1011" y="628" fontSize="14.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                  データの更新
                </text>
                <text x="1011" y="644" fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#334155">
                  AuditLogPanel.tsx / useDemoStore
                </text>
              </g>

              {/* ============================================================
                  7. BOTTOM EXPLANATION & BADGES (VISUALIZATION & AUDIT)
                 ============================================================ */}
              <text x="364" y="582" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                オントロジーDBを用いて、多数のオブジェクトの関連を状況図として可視化
              </text>
              <text x="364" y="598" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#0369a1">
                OntologyGraph.tsx | Phase1RiskView.tsx
              </text>

              <g filter="url(#card-shadow)">
                <rect x="192" y="612" width="215" height="38" fill="#0284c7" />
                <text x="299" y="637" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#ffffff">
                  関連の可視化
                </text>

                <rect x="419" y="612" width="225" height="38" fill="#9a3412" />
                <text x="531" y="637" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#ffffff">
                  根拠検証と承認実行
                </text>
              </g>

              {/* ============================================================
                  8. CONNECTING ARROWS (MATCHING SLIDE FLOWS)
                 ============================================================ */}
              {/* 人の要望 -> プロンプト作成 */}
              <line x1="152" y1="154" x2="205" y2="154" stroke="#2563eb" strokeWidth="3.2" markerEnd="url(#arrow-blue)" />

              {/* プロンプト作成 -> 候補の選択しJSONに変換 */}
              <line x1="334" y1="154" x2="389" y2="154" stroke="#ea580c" strokeWidth="3.2" markerEnd="url(#arrow-orange)" />

              {/* 候補選択 -> 計画オブジェクト候補 & ツールオブジェクト候補 */}
              <line x1="536" y1="150" x2="593" y2="134" stroke="#ea580c" strokeWidth="3.2" markerEnd="url(#arrow-orange)" />
              <line x1="536" y1="158" x2="593" y2="180" stroke="#ea580c" strokeWidth="3.2" markerEnd="url(#arrow-orange)" />

              {/* プロンプト作成 -> オントロジーDB (データの穴埋め) */}
              <line x1="272" y1="176" x2="272" y2="305" stroke="#ea580c" strokeWidth="3.2" markerEnd="url(#arrow-orange)" />
              <text x="280" y="218" fontSize="12" fontWeight="bold" fill="#0f172a">
                データの
              </text>
              <text x="280" y="234" fontSize="12" fontWeight="bold" fill="#0f172a">
                穴埋め
              </text>

              {/* 計画/ツールオブジェクト候補 -> 決定論的な実行条件判定 */}
              <line x1="686" y1="202" x2="686" y2="307" stroke="#2563eb" strokeWidth="3.2" markerEnd="url(#arrow-blue)" />
              <line x1="726" y1="150" x2="726" y2="307" stroke="#2563eb" strokeWidth="3.2" markerEnd="url(#arrow-blue)" />

              {/* External DBs -> AI-FDE -> オントロジーDB */}
              <line x1="130" y1="352" x2="154" y2="365" stroke="#2563eb" strokeWidth="2.8" />
              <line x1="130" y1="416" x2="154" y2="416" stroke="#2563eb" strokeWidth="2.8" />
              <line x1="130" y1="480" x2="154" y2="466" stroke="#2563eb" strokeWidth="2.8" />

              <line x1="186" y1="372" x2="237" y2="388" stroke="#2563eb" strokeWidth="3" markerEnd="url(#arrow-blue)" />
              <line x1="186" y1="416" x2="237" y2="416" stroke="#2563eb" strokeWidth="3" markerEnd="url(#arrow-blue)" />
              <line x1="186" y1="460" x2="237" y2="444" stroke="#2563eb" strokeWidth="3" markerEnd="url(#arrow-blue)" />

              {/* オントロジーDB -> 決定論的な実行条件判定 (Dashed Blue Arrow) */}
              <line
                x1="466"
                y1="456"
                x2="634"
                y2="367"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeDasharray="6,4"
                markerEnd="url(#arrow-blue-dashed)"
              />

              {/* オントロジーDB -> 下部「関連の可視化」解説への破線 */}
              <line
                x1="364"
                y1="478"
                x2="345"
                y2="564"
                stroke="#0f172a"
                strokeWidth="2.4"
                strokeDasharray="6,4"
              />

              {/* 決定論的な実行条件判定 -> 人による判断の要請 */}
              <line x1="700" y1="364" x2="700" y2="391" stroke="#2563eb" strokeWidth="3.2" markerEnd="url(#arrow-blue)" />

              {/* 人による判断の要請 -> 人による判断（承認） */}
              <polyline
                points="828,421 1011,421 1011,423"
                fill="none"
                stroke="#2563eb"
                strokeWidth="3.2"
                markerEnd="url(#arrow-blue)"
              />

              {/* 人による判断（承認） -> ツールの実行指示 */}
              <polyline
                points="1011,480 1011,503 833,503"
                fill="none"
                stroke="#2563eb"
                strokeWidth="3.2"
                markerEnd="url(#arrow-blue)"
              />

              {/* ツールの実行指示 -> ツールの実行 & データの更新 */}
              <polyline
                points="700,528 700,568 893,568"
                fill="none"
                stroke="#2563eb"
                strokeWidth="3.2"
                markerEnd="url(#arrow-blue)"
              />
              <polyline
                points="700,528 700,630 893,630"
                fill="none"
                stroke="#2563eb"
                strokeWidth="3.2"
                markerEnd="url(#arrow-blue)"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
