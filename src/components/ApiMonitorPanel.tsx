"use client";
import React, { useState, useEffect } from "react";

export interface DeterministicResult {
  missionId: string;
  fromDepotId: string;
  toDepotId: string;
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
export const ApiMonitorPanel: React.FC<{ upstreamResult: DeterministicResult }> = ({ upstreamResult }) => {
  const envKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"SIM" | "LIVE">(envKey ? "LIVE" : "SIM");
  const [apiKey, setApiKey] = useState(envKey);
  const [loading, setLoading] = useState(false);
  const [corrupt, setCorrupt] = useState(false);
  const [copied, setCopied] = useState<"REQ" | "RES" | null>(null);

  const copy = (txt: string, t: "REQ" | "RES") => {
    navigator.clipboard.writeText(txt);
    setCopied(t);
    setTimeout(() => setCopied(null), 2000);
  };

  const reqPayload = {
    systemInstruction: "確定データ(FACT_JSON)のみに基づき、ブリーフィング文と実行命令JSONを生成してください。推測・改変は厳禁です。",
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
  const simRes = (bad: boolean): LlmStructuredResponse => ({
    briefingText: `任務 ${upstreamResult.missionId} に対し、${upstreamResult.fromDepotId} から ${upstreamResult.toDepotId} へ部品 ${upstreamResult.targetPartId}（${upstreamResult.quantity}個）を緊急融通します。規定（${upstreamResult.firedRules.join(", ")}）により ${upstreamResult.rejectedTransportId} を除外し、期限（${upstreamResult.deadlineHours}h）内に到達可能な ${upstreamResult.selectedTransportId}（所要${upstreamResult.totalEffectiveHours}h）を採用します。`,
    proposedAction: {
      actionType: "EMERGENCY_TRANSFER",
      fromDepotId: upstreamResult.fromDepotId,
      toDepotId: upstreamResult.toDepotId,
      partId: upstreamResult.targetPartId,
      quantity: bad ? upstreamResult.quantity + 2 : upstreamResult.quantity,
      transportId: bad ? upstreamResult.rejectedTransportId : upstreamResult.selectedTransportId,
      lineageId: upstreamResult.lineageId,
    },
  });

  const [resJson, setResJson] = useState<LlmStructuredResponse>(() => simRes(false));
  useEffect(() => { if (mode === "SIM") setResJson(simRes(corrupt)); }, [upstreamResult, corrupt, mode]);

  const sendReq = async () => {
    if (mode === "SIM") { setResJson(simRes(corrupt)); return; }
    if (!apiKey.trim()) { alert("APIキーを入力してください"); return; }
    setLoading(true);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: JSON.stringify(reqPayload) }] }], generationConfig: { responseMimeType: "application/json" } }),
      });
      const d = await r.json();
      const t = d.candidates?.[0]?.content?.parts?.[0]?.text;
      if (t) setResJson(JSON.parse(t));
    } catch { alert("API通信エラー"); } finally { setLoading(false); }
  };

  const vals: ValidationItem[] = [
    { field: "発地拠点 (fromDepotId)", upstreamTruth: upstreamResult.fromDepotId, llmProposed: resJson.proposedAction.fromDepotId, status: upstreamResult.fromDepotId === resJson.proposedAction.fromDepotId ? "PASS" : "MISMATCH" },
    { field: "着地拠点 (toDepotId)", upstreamTruth: upstreamResult.toDepotId, llmProposed: resJson.proposedAction.toDepotId, status: upstreamResult.toDepotId === resJson.proposedAction.toDepotId ? "PASS" : "MISMATCH" },
    { field: "部品ID (partId)", upstreamTruth: upstreamResult.targetPartId, llmProposed: resJson.proposedAction.partId, status: upstreamResult.targetPartId === resJson.proposedAction.partId ? "PASS" : "MISMATCH" },
    { field: "数量 (quantity)", upstreamTruth: upstreamResult.quantity, llmProposed: resJson.proposedAction.quantity, status: upstreamResult.quantity === resJson.proposedAction.quantity ? "PASS" : "MISMATCH" },
    { field: "輸送便 (transportId)", upstreamTruth: upstreamResult.selectedTransportId, llmProposed: resJson.proposedAction.transportId, status: upstreamResult.selectedTransportId === resJson.proposedAction.transportId ? "PASS" : "MISMATCH" },
    { field: "根拠ID (lineageId)", upstreamTruth: upstreamResult.lineageId, llmProposed: resJson.proposedAction.lineageId, status: upstreamResult.lineageId === resJson.proposedAction.lineageId ? "PASS" : "MISMATCH" },
  ];
  const ok = vals.every((v) => v.status === "PASS");
  return (
    <div className="mt-6 border border-slate-700 rounded-lg bg-slate-900 text-slate-100 shadow-xl overflow-hidden font-sans">
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 gap-3">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 text-xs font-bold bg-indigo-600 text-white rounded">HARNESS API MONITOR</span>
          <h3 className="text-sm font-semibold">外部LLM API通信モニター ＆ 決定論バリデーション検証ログ</h3><span className={`px-2 py-0.5 text-[10px] font-bold rounded ${ok ? "bg-emerald-900 text-emerald-300" : "bg-rose-900 text-rose-300"}`}>{ok ? "ALL PASS" : "MISMATCH"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {mode === "SIM" && (
            <button onClick={() => setCorrupt(!corrupt)} className={`px-2.5 py-1 rounded font-medium border ${corrupt ? "bg-rose-600 border-rose-500 text-white" : "bg-slate-700 border-slate-600 text-amber-300"}`}>
              {corrupt ? "⚠ ハルシネーション発生中" : "異常JSONテスト（改ざん模擬）"}
            </button>
          )}
          <select value={mode} onChange={(e) => setMode(e.target.value as any)} className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100">
            <option value="SIM">モック応答（オフライン検証）</option>
            <option value="LIVE">実API接続（Gemini 2.5 Flash）</option>
          </select>
          {mode === "LIVE" && <input type="password" placeholder="Gemini API Key" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 w-40" />}
          <button onClick={sendReq} disabled={loading} className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 rounded font-medium text-white">{loading ? "通信中..." : "APIリクエスト送信"}</button>
          <button onClick={() => setIsOpen(!isOpen)} className="px-2 py-1 bg-slate-700 rounded text-slate-300">{isOpen ? "閉じる ▲" : "開く ▼"}</button>
        </div>
      </div>
      {isOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-700">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-sky-400">① API REQUEST（ハーネス ➔ 外部LLM）</span>
              <button onClick={() => copy(JSON.stringify(reqPayload, null, 2), "REQ")} className="px-2 py-0.5 text-[11px] bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-sky-300">{copied === "REQ" ? "✓ コピー完了" : "📋 コピー"}</button>
            </div>
            <pre className="text-[11px] bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto max-h-72 text-sky-200">{JSON.stringify(reqPayload, null, 2)}</pre>
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-purple-400">② API RESPONSE（外部LLM ➔ ハーネス）</span>
              <button onClick={() => copy(JSON.stringify(resJson, null, 2), "RES")} className="px-2 py-0.5 text-[11px] bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-purple-300">{copied === "RES" ? "✓ コピー完了" : "📋 コピー"}</button>
            </div>
            <pre className="text-[11px] bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto max-h-72 text-purple-200">{JSON.stringify(resJson, null, 2)}</pre>
          </div>
          <div className="p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-400">③ VALIDATION（6項目突き合わせ検証）</span>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${ok ? "bg-emerald-900 text-emerald-300" : "bg-rose-900 text-rose-300"}`}>{ok ? "ALL PASS（承認可）" : "MISMATCH（ブロック）"}</span>
              </div>
              <div className="space-y-1.5 mt-3">
                {vals.map((v, i) => (
                  <div key={i} className="p-2 rounded bg-slate-950 border border-slate-800 text-xs flex items-center justify-between">
                    <div>
                      <div className="text-slate-400 text-[11px]">{v.field}</div>
                      <div className="font-mono text-[11px]">上流: <span className="text-sky-300">{v.upstreamTruth}</span> / LLM: <span className="text-purple-300">{v.llmProposed}</span></div>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${v.status === "PASS" ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>{v.status}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">※ 外部LLMの実行命令JSONを盲信せず、上流の確定計算結果と全6項目を照合・検証してから承認ゲートへ渡します。</div>
          </div>
        </div>
      )}
    </div>
  );
};
