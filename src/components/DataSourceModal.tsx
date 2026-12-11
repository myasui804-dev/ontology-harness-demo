"use client";

import { useEffect, useRef } from "react";
import { Database, FileCode2, X } from "lucide-react";
import {
  DIGITIZED_SOURCES,
  ONTOLOGY_JSON_DOC,
} from "@/data/ontologyScenario";

interface DataSourceModalProps {
  open: boolean;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onClose: () => void;
}

export function DataSourceModal({
  open,
  activeTab,
  onSelectTab,
  onClose,
}: DataSourceModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const selectedSource = DIGITIZED_SOURCES.find((s) => s.id === activeTab);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(95vw,1000px)] max-h-[90vh] rounded-2xl border-2 border-slate-600 bg-[#0b1322] p-0 text-slate-100 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-700 bg-slate-900 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <FileCode2 className="h-5 w-5 text-cyan-400" />
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            ontology.json と 分散3情報源（MSN-01 原票データ）
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="モーダルを閉じる"
          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 bg-slate-950/80 px-6 py-3">
        <button
          type="button"
          onClick={() => onSelectTab("ontology")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "ontology"
              ? "bg-cyan-500 text-slate-950"
              : "bg-slate-900 text-slate-300 border border-slate-700 hover:text-white"
          }`}
        >
          <FileCode2 className="h-4 w-4" />
          ontology.json（統合モデル）
        </button>
        {DIGITIZED_SOURCES.map((src) => (
          <button
            key={src.id}
            type="button"
            onClick={() => onSelectTab(src.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer ${
              activeTab === src.id
                ? "bg-indigo-500 text-white"
                : "bg-slate-900 text-slate-300 border border-slate-700 hover:text-white"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {src.index}. {src.title}
          </button>
        ))}
      </div>

      <div className="max-h-[68vh] space-y-4 overflow-y-auto p-6">
        {activeTab === "ontology" ? (
          <>
            <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/30 px-4 py-3 text-sm sm:text-base leading-relaxed text-cyan-100">
              <strong>オントロジー定義（オブジェクト指向スキーマ JSON）</strong>：
              別々のシステムに格納された3つのデータ源を、各オブジェクト（Mission / Asset / Part / Depot / Transport）と関連リンク・決定論ルールとして機械可読に束ねたモデルです。
            </div>
            <pre className="overflow-x-auto rounded-xl border border-slate-700 bg-[#050911] p-4 font-mono text-xs sm:text-sm leading-relaxed text-cyan-100">
              {ONTOLOGY_JSON_DOC}
            </pre>
          </>
        ) : selectedSource ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3.5">
                <div className="text-xs font-bold text-slate-400">格納形式</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {selectedSource.format}
                </div>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3.5">
                <div className="text-xs font-bold text-slate-400">元システム</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {selectedSource.storage}
                </div>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3.5">
                <div className="text-xs font-bold text-slate-400">
                  ファイル名
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-cyan-300">
                  {selectedSource.fileName}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/25 px-4 py-3 text-sm sm:text-base leading-relaxed text-indigo-100">
              <strong>オントロジーへの取り込み役割：</strong>
              {selectedSource.ontologyRole}
            </div>

            <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-700 bg-[#050911] p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-100">
              {selectedSource.content}
            </pre>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
