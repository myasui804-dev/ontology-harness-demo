"use client";

import React, { useMemo } from "react";
import "@xyflow/react/dist/style.css";
import {
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  Handle,
  MarkerType,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Cpu,
  Package,
  Plane,
  ShieldAlert,
  Warehouse,
} from "lucide-react";
import { useDemoStore } from "@/store/useDemoStore";

type VisualTone = "risk" | "normal" | "lineage" | "muted" | "action" | "neutral";

interface OntologyNodeData extends Record<string, unknown> {
  entityId: string;
  entityType: string;
  title: string;
  metrics: string[];
  badge: string;
  tone: VisualTone;
  iconKey: "mission" | "asset" | "part" | "depot" | "transport" | "task";
}

function getToneClasses(tone: VisualTone) {
  switch (tone) {
    case "risk":
      return {
        card: "border-rose-500/90 bg-rose-950/55 shadow-[0_0_24px_rgba(244,63,94,0.28)]",
        badge: "border-rose-400/60 bg-rose-500/20 text-rose-200",
        typeText: "text-rose-300",
      };
    case "normal":
      return {
        card: "border-emerald-500/90 bg-emerald-950/45 shadow-[0_0_22px_rgba(16,185,129,0.24)]",
        badge: "border-emerald-400/60 bg-emerald-500/20 text-emerald-200",
        typeText: "text-emerald-300",
      };
    case "lineage":
      return {
        card: "border-amber-400 bg-gradient-to-br from-slate-900 via-sky-950/80 to-amber-950/60 shadow-[0_0_28px_rgba(251,191,36,0.35)] ring-2 ring-sky-400/60",
        badge: "border-amber-400/70 bg-amber-400/20 text-amber-200",
        typeText: "text-sky-300",
      };
    case "action":
      return {
        card: "border-cyan-400 bg-cyan-950/60 shadow-[0_0_26px_rgba(34,211,238,0.32)]",
        badge: "border-cyan-400/60 bg-cyan-500/20 text-cyan-100",
        typeText: "text-cyan-300",
      };
    case "muted":
      return {
        card: "border-slate-700/90 bg-slate-900/80 opacity-85",
        badge: "border-rose-500/40 bg-rose-500/10 text-rose-300",
        typeText: "text-slate-400",
      };
    default:
      return {
        card: "border-slate-700 bg-slate-900/95",
        badge: "border-slate-600 bg-slate-800 text-slate-300",
        typeText: "text-cyan-300",
      };
  }
}

function NodeIcon({
  iconKey,
  className,
}: {
  iconKey: OntologyNodeData["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "mission":
      return <Compass className={className} aria-hidden="true" />;
    case "asset":
      return <Cpu className={className} aria-hidden="true" />;
    case "part":
      return <Package className={className} aria-hidden="true" />;
    case "depot":
      return <Warehouse className={className} aria-hidden="true" />;
    case "transport":
      return <Plane className={className} aria-hidden="true" />;
    case "task":
      return <ClipboardCheck className={className} aria-hidden="true" />;
  }
}

function OntologyNodeComponent({ data }: NodeProps<Node<OntologyNodeData>>) {
  const styles = getToneClasses(data.tone);

  return (
    <div
      className={`min-w-[205px] max-w-[225px] rounded-xl border-2 px-3 py-2.5 text-left transition-all duration-300 ${styles.card}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-slate-900 !bg-cyan-400"
      />
      <div className="mb-1.5 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <NodeIcon iconKey={data.iconKey} className={`h-3.5 w-3.5 ${styles.typeText}`} />
          <span className={`font-mono text-[10px] font-bold tracking-wider uppercase ${styles.typeText}`}>
            {data.entityType} · {data.entityId}
          </span>
        </div>
      </div>
      <div className="mb-1.5 text-xs font-bold text-slate-100 leading-snug">
        {data.title}
      </div>
      <ul className="space-y-0.5 text-[11px] text-slate-300">
        {data.metrics.map((line, i) => (
          <li key={i} className="truncate font-mono text-[10.5px]">
            {line}
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <span
          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${styles.badge}`}
        >
          {data.tone === "risk" && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
          {data.tone === "normal" && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
          {data.tone === "lineage" && <ShieldAlert className="h-3 w-3" aria-hidden="true" />}
          {data.badge}
        </span>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-slate-900 !bg-cyan-400"
      />
    </div>
  );
}

const nodeTypes = {
  ontologyNode: OntologyNodeComponent,
};

interface OntologyGraphProps {
  compact?: boolean;
  highlightLineage?: boolean;
}

function OntologyGraphInner({
  compact = false,
  highlightLineage = false,
}: OntologyGraphProps) {
  const mission = useDemoStore((s) => s.mission);
  const asset = useDemoStore((s) => s.asset);
  const part = useDemoStore((s) => s.part);
  const depots = useDemoStore((s) => s.depots);
  const transports = useDemoStore((s) => s.transports);
  const tasks = useDemoStore((s) => s.tasks);
  const evaluation = useDemoStore((s) => s.evaluation);
  const lineageHighlighted = useDemoStore((s) => s.lineageHighlighted);
  const actionExecuted = useDemoStore((s) => s.actionExecuted);

  const showLineage = highlightLineage || lineageHighlighted;
  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const depMain = depots.find((d) => d.id === "DEP-MAIN") ?? depots[1];
  const trn01 = transports.find((t) => t.id === "TRN-01") ?? transports[0];
  const trn02 = transports.find((t) => t.id === "TRN-02") ?? transports[1];
  const trn02Cand = evaluation.candidates.find((c) => c.transport.id === "TRN-02");

  const { nodes, edges } = useMemo(() => {
    const chainTone: VisualTone = showLineage
      ? "neutral"
      : evaluation.hasCascadeRisk
        ? "risk"
        : "normal";

    const isLineageNode = (id: string) =>
      showLineage && evaluation.lineagePathIds.includes(id);

    const builtNodes: Node<OntologyNodeData>[] = [
      {
        id: "MSN-01",
        type: "ontologyNode",
        position: { x: 20, y: 120 },
        data: {
          entityId: mission.id,
          entityType: "Mission",
          title: mission.name,
          metrics: [
            `開始期限: ${mission.deadlineHours}時間後`,
            `要求稼働率: ${mission.requiredAvailability}%以上`,
          ],
          badge: evaluation.hasCascadeRisk
            ? "任務影響リスク"
            : "期限内遂行可能",
          tone: chainTone,
          iconKey: "mission",
        },
      },
      {
        id: "AST-01",
        type: "ontologyNode",
        position: { x: 275, y: 120 },
        data: {
          entityId: asset.id,
          entityType: "Asset",
          title: asset.name,
          metrics: [
            `現在稼働率: ${asset.availability}% → 予測 ${evaluation.projectedAvailability}%`,
            `状態: ${asset.status}`,
          ],
          badge: actionExecuted
            ? "代替手配中"
            : isLineageNode("AST-01")
              ? "根拠ノード"
              : evaluation.hasCascadeRisk
                ? "稼働率低下リスク"
                : "正常運用維持",
          tone: actionExecuted
            ? "action"
            : isLineageNode("AST-01")
              ? "lineage"
              : chainTone,
          iconKey: "asset",
        },
      },
      {
        id: "PRT-01",
        type: "ontologyNode",
        position: { x: 530, y: 120 },
        data: {
          entityId: part.id,
          entityType: "Part",
          title: part.name,
          metrics: [
            `整備所要数: ${part.requiredQty}個`,
            `不足数: ${evaluation.shortageQty}個`,
          ],
          badge: isLineageNode("PRT-01")
            ? "根拠ノード"
            : evaluation.hasCascadeRisk
              ? `${evaluation.shortageQty}個不足`
              : "所要数充足",
          tone: isLineageNode("PRT-01") ? "lineage" : chainTone,
          iconKey: "part",
        },
      },
      {
        id: "DEP-RMT",
        type: "ontologyNode",
        position: { x: 785, y: 20 },
        data: {
          entityId: depRmt.id,
          entityType: "Depot",
          title: depRmt.name,
          metrics: [
            `現在在庫: ${depRmt.prt01Stock}個`,
            `定期補充: ${depRmt.nextReplenishmentHours}h後 (+${depRmt.replenishmentQty})`,
          ],
          badge: isLineageNode("DEP-RMT")
            ? "根拠ノード"
            : evaluation.hasCascadeRisk
              ? "補充間に合わず"
              : "期限内補充OK",
          tone: isLineageNode("DEP-RMT") ? "lineage" : chainTone,
          iconKey: "depot",
        },
      },
      {
        id: "DEP-MAIN",
        type: "ontologyNode",
        position: { x: 785, y: 220 },
        data: {
          entityId: depMain.id,
          entityType: "Depot",
          title: depMain.name,
          metrics: [
            `PRT-01在庫: ${depMain.prt01Stock}個`,
            `役割: 本土中央補給`,
          ],
          badge: isLineageNode("DEP-MAIN") ? "根拠ノード（融通元）" : "在庫余裕あり",
          tone: isLineageNode("DEP-MAIN") ? "lineage" : "normal",
          iconKey: "depot",
        },
      },
      {
        id: "TRN-01",
        type: "ontologyNode",
        position: { x: 1055, y: 20 },
        data: {
          entityId: trn01.id,
          entityType: "Transport",
          title: trn01.name,
          metrics: [
            `所要時間: ${trn01.durationHours}時間`,
            `コンテナ換装+24h・夜間+18h(計78h)`,
          ],
          badge: "ルール除外（利用不可）",
          tone: "muted",
          iconKey: "transport",
        },
      },
      {
        id: "TRN-02",
        type: "ontologyNode",
        position: { x: 1055, y: 220 },
        data: {
          entityId: trn02.id,
          entityType: "Transport",
          title: trn02.name,
          metrics: [
            `所要時間: ${trn02.durationHours}時間`,
            `制約: ${trn02.constraint}`,
          ],
          badge: isLineageNode("TRN-02")
            ? "根拠パス終端（適合）"
            : trn02Cand?.isValid
              ? "条件適合（48h）"
              : "期限超過・不適合",
          tone: isLineageNode("TRN-02")
            ? "lineage"
            : trn02Cand?.isValid
              ? "normal"
              : "risk",
          iconKey: "transport",
        },
      },
    ];

    if (actionExecuted && tasks.length > 0) {
      const tsk = tasks[0];
      builtNodes.push({
        id: tsk.id,
        type: "ontologyNode",
        position: { x: 530, y: 315 },
        data: {
          entityId: tsk.id,
          entityType: "Task",
          title: tsk.title,
          metrics: [
            `経路: ${tsk.fromDepotId} → ${tsk.toDepotId}`,
            `輸送: ${tsk.transportId} / 数量: ${tsk.qty}個`,
          ],
          badge: tsk.status,
          tone: "action",
          iconKey: "task",
        },
      });
    }

    const riskEdgeColor = evaluation.hasCascadeRisk ? "#f43f5e" : "#10b981";
    const lineageEdgeColor = "#f59e0b";

    const edgeStyle = (
      isRiskPath: boolean,
      isLineagePath: boolean,
      muted = false
    ) => {
      if (showLineage && isLineagePath) {
        return {
          animated: true,
          style: { stroke: lineageEdgeColor, strokeWidth: 3.5 },
          markerEnd: { type: MarkerType.ArrowClosed, color: lineageEdgeColor },
          labelStyle: { fill: "#fde68a", fontSize: 10, fontWeight: 700 },
          labelBgStyle: { fill: "#1e1b0d", fillOpacity: 0.9 },
        };
      }
      if (muted) {
        return {
          animated: false,
          style: {
            stroke: "#475569",
            strokeWidth: 1.5,
            strokeDasharray: "5 5",
          },
          markerEnd: { type: MarkerType.ArrowClosed, color: "#475569" },
          labelStyle: { fill: "#94a3b8", fontSize: 10 },
          labelBgStyle: { fill: "#0f172a", fillOpacity: 0.85 },
        };
      }
      if (isRiskPath) {
        return {
          animated: evaluation.hasCascadeRisk,
          style: { stroke: riskEdgeColor, strokeWidth: 2.8 },
          markerEnd: { type: MarkerType.ArrowClosed, color: riskEdgeColor },
          labelStyle: {
            fill: evaluation.hasCascadeRisk ? "#fecdd3" : "#a7f3d0",
            fontSize: 10,
            fontWeight: 700,
          },
          labelBgStyle: { fill: "#0f172a", fillOpacity: 0.9 },
        };
      }
      return {
        animated: false,
        style: { stroke: "#38bdf8", strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#38bdf8" },
        labelStyle: { fill: "#bae6fd", fontSize: 10 },
        labelBgStyle: { fill: "#0f172a", fillOpacity: 0.85 },
      };
    };

    const builtEdges: Edge[] = [
      {
        id: "e-msn-ast",
        source: "MSN-01",
        target: "AST-01",
        label: "割当装備",
        ...edgeStyle(true, false),
      },
      {
        id: "e-ast-prt",
        source: "AST-01",
        target: "PRT-01",
        label: "整備交換(2個)",
        ...edgeStyle(true, true),
      },
      {
        id: "e-prt-rmt",
        source: "PRT-01",
        target: "DEP-RMT",
        label: "前方在庫照会",
        ...edgeStyle(true, true),
      },
      {
        id: "e-prt-main",
        source: "PRT-01",
        target: "DEP-MAIN",
        label: "本土在庫照会",
        ...edgeStyle(false, false),
      },
      {
        id: "e-rmt-main",
        source: "DEP-RMT",
        target: "DEP-MAIN",
        label: "融通要請(1個)",
        ...edgeStyle(false, true),
      },
      {
        id: "e-main-trn01",
        source: "DEP-MAIN",
        target: "TRN-01",
        label: "実効78h・除外",
        ...edgeStyle(false, false, true),
      },
      {
        id: "e-main-trn02",
        source: "DEP-MAIN",
        target: "TRN-02",
        label: trn02Cand?.isValid ? "適合ルート(48h)" : "期限超過(48h)",
        ...edgeStyle(false, true),
      },
    ];

    if (actionExecuted && tasks.length > 0) {
      builtEdges.push({
        id: "e-tsk-ast",
        source: tasks[0].id,
        target: "AST-01",
        label: "緊急融通手配",
        animated: true,
        style: { stroke: "#22d3ee", strokeWidth: 2.5 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#22d3ee" },
        labelStyle: { fill: "#a5f3fc", fontSize: 10, fontWeight: 700 },
        labelBgStyle: { fill: "#083344", fillOpacity: 0.9 },
      });
    }

    return { nodes: builtNodes, edges: builtEdges };
  }, [
    mission,
    asset,
    part,
    depRmt,
    depMain,
    trn01,
    trn02,
    trn02Cand,
    tasks,
    evaluation,
    showLineage,
    actionExecuted,
  ]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#070d18]">
      {/* Graph Header Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-900/60 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-slate-200">
          <span>オントロジー連鎖マップ（Ontology Graph）</span>
          {showLineage && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-[11px] text-amber-200">
              根拠パス検証ハイライト: AST-01 → PRT-01 → DEP-RMT → DEP-MAIN → TRN-02
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" aria-hidden="true" />
            連鎖リスク
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
            正常／適合
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" aria-hidden="true" />
            根拠リネージ
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" aria-hidden="true" />
            承認実行タスク
          </span>
        </div>
      </div>

      <div
        className={`ops-grid-bg w-full ${compact ? "h-[330px]" : "h-[430px]"}`}
        aria-label="オントロジー関係図キャンバス"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.16 }}
          minZoom={0.45}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#1e293b"
          />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

export function OntologyGraph(props: OntologyGraphProps) {
  return (
    <ReactFlowProvider>
      <OntologyGraphInner {...props} />
    </ReactFlowProvider>
  );
}
