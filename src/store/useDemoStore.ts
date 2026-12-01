"use client";

import { create } from "zustand";
import {
  AIAnalysisBundle,
  AiMode,
  Asset,
  AuditLogEntry,
  Depot,
  DeterministicEvaluation,
  Mission,
  Part,
  PhaseId,
  TaskItem,
  Transport,
  buildHarnessPrompt,
  buildRawLlmPrompt,
  evaluateOntology,
  generateMockAiBundle,
  getInitialOntologyState,
} from "@/lib/ontology";

interface DemoStoreState {
  phase: PhaseId;
  aiMode: AiMode;
  ingested: boolean;
  isIngesting: boolean;
  ingestStep: number;

  mission: Mission;
  asset: Asset;
  part: Part;
  depots: Depot[];
  transports: Transport[];
  tasks: TaskItem[];
  auditLogs: AuditLogEntry[];

  evaluation: DeterministicEvaluation;
  aiBundle: AIAnalysisBundle;
  aiLoading: boolean;

  lineageHighlighted: boolean;
  actionExecuted: boolean;

  setPhase: (phase: PhaseId) => void;
  setAiMode: (mode: AiMode) => void;
  startIngestion: () => void;
  completeIngestion: () => void;
  setDepRmtReplenishment: (hours: number) => void;
  setMissionDeadline: (hours: number) => void;
  toggleLineageHighlight: (force?: boolean) => void;
  approveAndExecuteAction: () => void;
  refreshAiComparison: () => Promise<void>;
  resetDemo: () => void;
}

function buildInitialStateData() {
  const base = getInitialOntologyState();
  const evaluation = evaluateOntology(base);
  const aiBundle = generateMockAiBundle(base, evaluation);
  return {
    ...base,
    evaluation,
    aiBundle,
  };
}

function computeIntegrityHash(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (
    "sha256:" +
    (h2 >>> 0).toString(16).padStart(8, "0") +
    (h1 >>> 0).toString(16).padStart(8, "0") +
    "9f3a8c21"
  );
}

const initialData = buildInitialStateData();

export const useDemoStore = create<DemoStoreState>((set, get) => ({
  phase: 0,
  aiMode: "mock",
  ingested: false,
  isIngesting: false,
  ingestStep: 0,

  mission: initialData.mission,
  asset: initialData.asset,
  part: initialData.part,
  depots: initialData.depots,
  transports: initialData.transports,
  tasks: [],
  auditLogs: [],

  evaluation: initialData.evaluation,
  aiBundle: initialData.aiBundle,
  aiLoading: false,

  lineageHighlighted: false,
  actionExecuted: false,

  setPhase: (phase) => {
    set({ phase });
    if (phase === 2 && get().aiMode === "gemini") {
      void get().refreshAiComparison();
    }
  },

  setAiMode: (aiMode) => {
    set({ aiMode });
    if (aiMode === "mock") {
      const state = get();
      const mock = generateMockAiBundle(
        {
          mission: state.mission,
          asset: state.asset,
          part: state.part,
          depots: state.depots,
          transports: state.transports,
        },
        state.evaluation
      );
      set({ aiBundle: mock, aiLoading: false });
    } else {
      void get().refreshAiComparison();
    }
  },

  startIngestion: () => {
    set({ isIngesting: true, ingestStep: 1 });
    setTimeout(() => {
      if (get().isIngesting) set({ ingestStep: 2 });
    }, 380);
    setTimeout(() => {
      if (get().isIngesting) set({ ingestStep: 3 });
    }, 760);
    setTimeout(() => {
      if (get().isIngesting) {
        set({ isIngesting: false, ingested: true, ingestStep: 4 });
      }
    }, 1150);
  },

  completeIngestion: () => {
    set({ isIngesting: false, ingested: true, ingestStep: 4 });
  },

  setDepRmtReplenishment: (hours) => {
    const state = get();
    const depots = state.depots.map((d) =>
      d.id === "DEP-RMT" ? { ...d, nextReplenishmentHours: hours } : d
    );
    const snapshot = {
      mission: state.mission,
      asset: state.asset,
      part: state.part,
      depots,
      transports: state.transports,
    };
    const evaluation = evaluateOntology(snapshot);
    const mock = generateMockAiBundle(snapshot, evaluation);
    set({ depots, evaluation, aiBundle: mock });

    if (state.aiMode === "gemini") {
      void get().refreshAiComparison();
    }
  },

  setMissionDeadline: (hours) => {
    const state = get();
    const mission = { ...state.mission, deadlineHours: hours };
    const snapshot = {
      mission,
      asset: state.asset,
      part: state.part,
      depots: state.depots,
      transports: state.transports,
    };
    const evaluation = evaluateOntology(snapshot);
    const mock = generateMockAiBundle(snapshot, evaluation);
    set({ mission, evaluation, aiBundle: mock });

    if (state.aiMode === "gemini") {
      void get().refreshAiComparison();
    }
  },

  toggleLineageHighlight: (force) => {
    set((state) => ({
      lineageHighlighted:
        typeof force === "boolean" ? force : !state.lineageHighlighted,
    }));
  },

  approveAndExecuteAction: () => {
    const state = get();
    if (state.actionExecuted || !state.evaluation.recommendedCandidate) {
      return;
    }

    const nowIso = new Date().toISOString();
    const prevAssetStatus = state.asset.status;
    const prevMainStock =
      state.depots.find((d) => d.id === "DEP-MAIN")?.prt01Stock ?? 5;

    const updatedAsset: Asset = {
      ...state.asset,
      status: "代替手配中",
    };

    const updatedDepots = state.depots.map((d) =>
      d.id === "DEP-MAIN"
        ? { ...d, prt01Stock: Math.max(0, d.prt01Stock - 1) }
        : d
    );

    const newTask: TaskItem = {
      id: "TSK-104",
      title: "本土からのPRT-01緊急融通手配",
      targetAssetId: "AST-01",
      partId: "PRT-01",
      qty: 1,
      fromDepotId: "DEP-MAIN",
      toDepotId: "DEP-RMT",
      transportId: state.evaluation.recommendedCandidate.transport.id,
      status: "起票済・手配進行中",
      createdAt: nowIso,
    };

    const lineagePathId = "LIN-MSN01-PRT01-TRN02";
    const newAuditLog: AuditLogEntry = {
      id: `AUD-${String(state.auditLogs.length + 1).padStart(3, "0")}`,
      timestamp: nowIso,
      actor: "兵站担当官（承認ゲート通過）",
      actionType: "EMERGENCY_PART_DISPATCH",
      lineagePathId,
      lineageNodes: state.evaluation.lineagePathIds,
      summary:
        "AST-01 の推進モジュール不足(1個)に対し、本土拠点(DEP-MAIN)から代替予備便(TRN-02)による緊急融通タスク TSK-104 を起票・承認実行。",
      diff: {
        target: "AST-01 / DEP-MAIN / Task",
        before: {
          "AST-01.status": prevAssetStatus,
          "DEP-MAIN.PRT-01": prevMainStock,
          "TSK-104": "未起票",
        },
        after: {
          "AST-01.status": "代替手配中",
          "DEP-MAIN.PRT-01": Math.max(0, prevMainStock - 1),
          "TSK-104": "起票済・手配進行中",
        },
      },
      integrityHash: computeIntegrityHash(`${nowIso}:${lineagePathId}:TSK-104`),
    };

    const snapshot = {
      mission: state.mission,
      asset: updatedAsset,
      part: state.part,
      depots: updatedDepots,
      transports: state.transports,
    };

    set({
      asset: updatedAsset,
      depots: updatedDepots,
      tasks: [newTask, ...state.tasks],
      auditLogs: [newAuditLog, ...state.auditLogs],
      evaluation: evaluateOntology(snapshot),
      lineageHighlighted: true,
      actionExecuted: true,
    });
  },

  refreshAiComparison: async () => {
    const state = get();
    if (state.aiMode === "mock") {
      const mock = generateMockAiBundle(
        {
          mission: state.mission,
          asset: state.asset,
          part: state.part,
          depots: state.depots,
          transports: state.transports,
        },
        state.evaluation
      );
      set({ aiBundle: mock, aiLoading: false });
      return;
    }

    const depRmt =
      state.depots.find((d) => d.id === "DEP-RMT") ?? state.depots[0];
    const rawPrompt = buildRawLlmPrompt(
      state.mission.deadlineHours,
      depRmt.nextReplenishmentHours ?? 96
    );
    const harnessPrompt = buildHarnessPrompt(
      {
        mission: state.mission,
        asset: state.asset,
        part: state.part,
        depots: state.depots,
        transports: state.transports,
      },
      state.evaluation
    );

    set({ aiLoading: true });
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawPrompt, harnessPrompt }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        rawResponse?: string;
        harnessResponse?: string;
        error?: string;
      };

      if (json.ok && json.rawResponse && json.harnessResponse) {
        set({
          aiBundle: {
            rawResponse: json.rawResponse,
            harnessResponse: json.harnessResponse,
            source: "gemini",
          },
          aiLoading: false,
        });
      } else {
        const latest = get();
        const fallback = generateMockAiBundle(
          {
            mission: latest.mission,
            asset: latest.asset,
            part: latest.part,
            depots: latest.depots,
            transports: latest.transports,
          },
          latest.evaluation
        );
        set({
          aiBundle: {
            ...fallback,
            source: "gemini-fallback",
            notice:
              json.error ??
              "Gemini API が利用できないためモックAI出力へフォールバックしました。",
          },
          aiLoading: false,
        });
      }
    } catch {
      const latest = get();
      const fallback = generateMockAiBundle(
        {
          mission: latest.mission,
          asset: latest.asset,
          part: latest.part,
          depots: latest.depots,
          transports: latest.transports,
        },
        latest.evaluation
      );
      set({
        aiBundle: {
          ...fallback,
          source: "gemini-fallback",
          notice:
            "ネットワークまたはAPI呼び出しエラーのためモックAI出力へフォールバックしました。",
        },
        aiLoading: false,
      });
    }
  },

  resetDemo: () => {
    const fresh = buildInitialStateData();
    set({
      phase: 0,
      ingested: false,
      isIngesting: false,
      ingestStep: 0,
      mission: fresh.mission,
      asset: fresh.asset,
      part: fresh.part,
      depots: fresh.depots,
      transports: fresh.transports,
      tasks: [],
      auditLogs: [],
      evaluation: fresh.evaluation,
      aiBundle: fresh.aiBundle,
      aiLoading: false,
      lineageHighlighted: false,
      actionExecuted: false,
    });
  },
}));
