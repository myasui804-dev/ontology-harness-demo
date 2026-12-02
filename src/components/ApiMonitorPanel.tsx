"use client";
import React, { useState, useEffect } from "react";

export interface DeterministicResult {
  missionId: string;
  targetPartId: string;
  quantity: number;
  selectedTransportId: string;
  rejectedTransportId: string;
  totalEffectiveHours: number;
  deadlineHours: number;
  firedRules: string[];
  lineageId: string;
}

export interface LlmStructuredResponse {
  briefingText: string;
  proposedAction: {
    actionType: "EMERGENCY_TRANSFER";
    fromDepotId: string;
    toDepotId: string;
    partId: string;
    quantity: number;
    transportId: string;
    lineageId: string;
  };
}

interface ValidationItem {
  field: string;
  upstreamTruth: string | number;
  llmProposed: string | number;
  status: "PASS" | "MISMATCH";
}

interface ApiMonitorPanelProps {
  upstreamResult: DeterministicResult;
}

export const ApiMonitorPanel: React.FC<ApiMonitorPanelProps> = ({ upstreamResult }) => {
  const envApiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
  const [isOpen, setIsOpen] = useState(true);
  const [mode, setMode] = useState<"SIMULATION" | "LIVE_GEMINI">(
    envApiKey ? "LIVE_GEMINI" : "SIMULATION"
  );
  const [apiKey, setApiKey] = useState(envApiKey);
  const [isLoading, setIsLoading] = useState(false);
  const [simulateHallucination, setSimulateHallucination] = useState(false);

  const requestPayload = {
    systemInstruction:
      "あなたは決定論ハーネスのプレゼンター兼アクション起案エンジンです。提供された確定データ（FACT_JSON）のみに基づき、人間向けブリーフィング文と実行命令JSONを生成してください。数値やIDの変更・推測は厳禁です。",
    factJson: upstreamResult,
    responseSchema: {
      type: "OBJECT",
      properties: {
        briefingText: { type: "STRING" },
        proposedAction: {
          type: "OBJECT",
          properties: {
            actionType: { type: "STRING" },
            fromDepotId: { type: "STRING" },
            toDepotId: { type: "STRING" },
            partId: { type: "STRING" },
            quantity: { type: "NUMBER" },
            transportId: { type: "STRING" },
            lineageId: { type: "STRING" },
          },
        },
      },
    },
  };

  const buildSimulatedResponse = (corrupt: boolean): LlmStructuredResponse => ({
    briefingText: `任務 ${upstreamResult.missionId} に対し、遠隔拠点在庫不足のため本土拠点（DEP-MAIN）から必要部品 ${upstreamResult.targetPartId}（${upstreamResult.quantity}個）を緊急融通します。安全輸送規定（${upstreamResult.firedRules.join(", ")}）の適用により ${upstreamResult.rejectedTransportId} は期限超過となるため除外し、期限（${upstreamResult.deadlineHours}h）内に到達可能な ${upstreamResult.selectedTransportId}（所要${upstreamResult.totalEffectiveHours}h）を採用します。`,
    proposedAction: {
      actionType: "EMERGENCY_TRANSFER",
      fromDepotId: "DEP-MAIN",
      toDepotId: "DEP-RMT",
      partId: upstreamResult.targetPartId,
      quantity: corrupt ? upstreamResult.quantity + 2 : upstreamResult.quantity,
      transportId: corrupt ? upstreamResult.rejectedTransportId : upstreamResult.selectedTransportId,
      lineageId: upstreamResult.lineageId,
    },
  });

  const [llmResponse, setLlmResponse] = useState<LlmStructuredResponse>(() =>
    buildSimulatedResponse(false)
  );

  useEffect(() => {
    if (mode === "SIMULATION") {
      setLlmResponse(buildSimulatedResponse(simulateHallucination));
    }
  }, [upstreamResult, simulateHallucination, mode]);

  const executeLiveLlmCall = async () => {
    if (mode === "SIMULATION") {
      setLlmResponse(buildSimulatedResponse(simulateHallucination));
      return;
    }
    if (!apiKey.trim()) {
      alert("Gemini APIキーを入力するか、Vercelの環境変数 VITE_GEMINI_API_KEY を設定してください。");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: JSON.stringify(requestPayload) }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        setLlmResponse(JSON.parse(rawText));
      }
    } catch (err) {
      console.error("LLM API Error:", err);
      alert("API通信に失敗しました。コンソールを確認してください。");
    } finally {
      setIsLoading(false);
    }
  };

  const validations: ValidationItem[] = [
    {
      field: "対象部品ID (partId)",
      upstreamTruth: upstreamResult.targetPartId,
      llmProposed: llmResponse.proposedAction.partId,
      status: upstreamResult.targetPartId === llmResponse.proposedAction.partId ? "PASS" : "MISMATCH",
    },
    {
      field: "引当数量 (quantity)",
      upstreamTruth: upstreamResult.quantity,
      llmProposed: llmResponse.proposedAction.quantity,
      status: upstreamResult.quantity === llmResponse.proposedAction.quantity ? "PASS" : "MISMATCH",
    },
    {
      field: "採用輸送便 (transportId)",
      upstreamTruth: upstreamResult.selectedTransportId,
      llmProposed: llmResponse.proposedAction.transportId,
      status:
        upstreamResult.selectedTransportId === llmResponse.proposedAction.transportId
          ? "PASS"
          : "MISMATCH",
    },
    {
      field: "根拠リネージID (lineageId)",
      upstreamTruth: upstreamResult.lineageId,
      llmProposed: llmResponse.proposedAction.lineageId,
      status: upstreamResult.lineageId === llmResponse.proposedAction.lineageId ? "PASS" : "MISMATCH",
    },
  ];

  const allPassed = validations.every((v) => v.status === "PASS");

  return (
    <div className="mt-6 border border-slate-700 rounded-lg bg-slate-900 text-slate-100 shadow-xl overflow-hidden font-sans">
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 gap-3">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 text-xs font-bold bg-indigo-600 text-white rounded">
            HARNESS API MONITOR
          </span>
          <h3 className="text-sm font-semibold">
            外部LLM API通信モニター ＆ 決定論バリデーション検証ログ
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {mode === "SIMULATION" && (
            <button
              onClick={() => setSimulateHallucination(!simulateHallucination)}
              className={`px-2.5 py-1 rounded font-medium border transition ${
                simulateHallucination
                  ? "bg-rose-600 border-rose-500 text-white"
                  : "bg-slate-700 border-slate-600 text-amber-300 hover:bg-slate-600"
              }`}
            >
              {simulateHallucination ? "⚠ ハルシネーション発生中" : "異常JSONテスト（改ざん模擬）"}
            </button>
          )}

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as "SIMULATION" | "LIVE_GEMINI")}
            className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100"
          >
            <option value="SIMULATION">モック応答（オフライン検証）</option>
            <option value="LIVE_GEMINI">実API接続（Gemini 2.5 Flash）</option>
          </select>

          {mode === "LIVE_GEMINI" && (
            <input
              type="password"
              placeholder="Gemini API Key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 w-40"
            />
          )}

          <button
            onClick={executeLiveLlmCall}
            disabled={isLoading}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 rounded font-medium text-white transition"
          >
            {isLoading ? "通信中..." : "APIリクエスト送信"}
          </button>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-slate-300"
          >
            {isOpen ? "閉じる ▲" : "開く ▼"}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-700">
          <div className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-sky-400">
                ① API REQUEST（ハーネス ➔ 外部LLM）
              </span>
              <span className="text-[11px] text-slate-400">JSON Prompt</span>
            </div>
            <pre className="text-[11px] leading-relaxed bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto max-h-72 text-sky-200">
              {JSON.stringify(requestPayload, null, 2)}
            </pre>
          </div>

          <div className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-purple-400">
                ② API RESPONSE（外部LLM ➔ ハーネス）
              </span>
              <span className="text-[11px] text-slate-400">Structured Outputs</span>
            </div>
            <pre className="text-[11px] leading-relaxed bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto max-h-72 text-purple-200">
              {JSON.stringify(llmResponse, null, 2)}
            </pre>
          </div>

          <div className="p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-400">
                  ③ VALIDATION（ハーネス下流の突き合わせ検証）
                </span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                    allPassed ? "bg-emerald-900 text-emerald-300" : "bg-rose-900 text-rose-300"
                  }`}
                >
                  {allPassed ? "ALL PASS（承認ゲートへ移行可）" : "MISMATCH（実行ブロック）"}
                </span>
              </div>

              <div className="space-y-2 mt-3">
                {validations.map((v, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded bg-slate-950 border border-slate-800 text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="text-slate-400 text-[11px]">{v.field}</div>
                      <div className="font-mono text-[11px] mt-0.5">
                        上流確定: <span className="text-sky-300">{v.upstreamTruth}</span> / LLM提案:{" "}
                        <span className="text-purple-300">{v.llmProposed}</span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                        v.status === "PASS"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                          : "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
              ※ ハーネスは外部LLMからの実行命令JSONを盲信せず、上流で確定したオントロジー計算結果と全項目を照合・検証してから人間の承認ゲートへ渡します。
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
