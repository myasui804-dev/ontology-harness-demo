"use client";

import React, { useState } from "react";
import { Code2, FileCheck2, Lock, TableProperties } from "lucide-react";
import { useDemoStore } from "@/store/useDemoStore";

export function AuditLogPanel() {
  const auditLogs = useDemoStore((s) => s.auditLogs);
  const [viewMode, setViewMode] = useState<"table" | "json">("table");

  return (
    <section
      aria-labelledby="audit-log-heading"
      className="rounded-xl border border-slate-800 bg-[#0b1322] p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <h2 id="audit-log-heading" className="text-sm font-bold text-slate-100">
            監査ログ（Audit Log / Immutable Action Ledger）
          </h2>
          <span className="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
            {auditLogs.length} 件
          </span>
        </div>

        <div
          role="group"
          aria-label="監査ログ表示形式"
          className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900 p-0.5"
        >
          <button
            type="button"
            aria-pressed={viewMode === "table"}
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              viewMode === "table"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <TableProperties className="h-3.5 w-3.5" aria-hidden="true" />
            テーブル
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "json"}
            onClick={() => setViewMode("json")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              viewMode === "json"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </button>
        </div>
      </div>

      {auditLogs.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-slate-800 bg-[#060b14] p-4 text-xs text-slate-400">
          <FileCheck2 className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span>
            監査ログはまだ記録されていません。Phase 3 で「承認して業務Actionを実行」を行うと、改ざん検証ハッシュ付きの実行履歴が追記されます。
          </span>
        </div>
      ) : viewMode === "json" ? (
        <pre className="max-h-72 overflow-auto rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[11px] leading-relaxed text-cyan-200">
          {JSON.stringify(auditLogs, null, 2)}
        </pre>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="sr-only">
              承認済み業務アクションの監査ログ一覧
            </caption>
            <thead className="bg-slate-900/95 text-[11px] uppercase tracking-wider text-slate-300">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  ID / タイムスタンプ
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  承認者
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  根拠パスID
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  実行Action内容
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  状態変更差分（Before → After）
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#060b14]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="align-top hover:bg-slate-900/40">
                  <td className="px-3 py-2.5 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                    <div className="font-bold text-cyan-300">{log.id}</div>
                    <div>{log.timestamp}</div>
                    <div className="mt-1 text-[10px] text-slate-500">
                      {log.integrityHash}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-200 whitespace-nowrap">
                    {log.actor}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px]">
                    <span className="inline-block rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-amber-200">
                      {log.lineagePathId}
                    </span>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {log.lineageNodes.join(" → ")}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-200 max-w-xs">
                    <div className="font-mono text-[10px] font-bold text-emerald-300">
                      {log.actionType}
                    </div>
                    <div className="mt-0.5 text-[11.5px]">{log.summary}</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10.5px]">
                    <div className="space-y-1">
                      {Object.keys(log.diff.before).map((key) => (
                        <div key={key} className="flex flex-wrap items-center gap-1.5">
                          <span className="text-slate-400">{key}:</span>
                          <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-200">
                            {String(log.diff.before[key])}
                          </span>
                          <span className="text-slate-500">→</span>
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-200">
                            {String(log.diff.after[key])}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
