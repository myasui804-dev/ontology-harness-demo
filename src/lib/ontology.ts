export type PhaseId = 0 | 1 | 2 | 3;
export type AiMode = "mock" | "gemini";

export interface Mission {
  id: string;
  name: string;
  area: string;
  deadlineHours: number;
  requiredAvailability: number;
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  availability: number;
  status: "運用中" | "代替手配中" | "整備待機";
}

export interface Part {
  id: string;
  name: string;
  requiredQty: number;
  wearNote: string;
}

export interface Depot {
  id: string;
  name: string;
  role: "遠隔前方拠点" | "本土補給拠点";
  prt01Stock: number;
  nextReplenishmentHours: number | null;
  replenishmentQty: number;
}

export interface Transport {
  id: string;
  name: string;
  durationHours: number;
  constraint: string;
  available: boolean;
  fromDepotId: string;
  toDepotId: string;
}

export interface TaskItem {
  id: string;
  title: string;
  targetAssetId: string;
  partId: string;
  qty: number;
  fromDepotId: string;
  toDepotId: string;
  transportId: string;
  status: "起票済・手配進行中" | "完了";
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actionType: string;
  lineagePathId: string;
  lineageNodes: string[];
  summary: string;
  diff: {
    target: string;
    before: Record<string, string | number>;
    after: Record<string, string | number>;
  };
  integrityHash: string;
}

export interface CandidateEvaluation {
  id: string;
  label: string;
  transport: Transport;
  isValid: boolean;
  statusLabel: "条件適合" | "ルール除外" | "条件不適合（期限超過）";
  reasons: string[];
  arrivalHours: number;
  conditionNote?: string;
}

export interface DeterministicEvaluation {
  inTimeReplenishmentQty: number;
  effectiveRmtStock: number;
  shortageQty: number;
  hasCascadeRisk: boolean;
  projectedAvailability: number;
  riskSummary: string;
  candidates: CandidateEvaluation[];
  recommendedCandidate: CandidateEvaluation | null;
  lineagePathIds: string[];
  lineageEdgeIds: string[];
}

export interface AIAnalysisBundle {
  rawResponse: string;
  harnessResponse: string;
  source: "mock" | "gemini" | "gemini-fallback";
  notice?: string;
}

export const RAW_LEDGER_CSV = `record_type,id,name,location_or_role,metric_or_stock,constraint_or_note,updated_at
MISSION,MSN-01,南西諸島・広域警戒監視任務,南西空域,deadline=72h,高優先度・連続監視要件,2026-12-01T01:00Z
ASSET,AST-01,長時間滞空型無人機,DEP-RMT配備,avail=90%/status=運用中,推進モジュール点検周期到達,2026-12-01T02:10Z
ASSET,AST-02,中高度滞空無人機,DEP-MAIN予備,avail=100%/status=待機中,別任務割当済(転用不可),2026-12-01T02:15Z
PART_MASTER,PRT-01,推進モジュール,推進系基幹部品,unit=個,危険物等級:Class-1.4S(火工品内蔵)/高摩耗時緊急交換推奨,2026-11-28T09:00Z
DEPOT_INV,DEP-RMT,遠隔前方拠点,前方展開基地,PRT-01_stock=1,次回定期補充=96h後(2個),2026-12-01T03:00Z
DEPOT_INV,DEP-MAIN,本土補給拠点,後方中央倉庫,PRT-01_stock=5,常備在庫あり,2026-12-01T03:05Z
TRANSPORT,TRN-01,優先航空輸送便,DEP-MAIN->DEP-RMT,eta=28h,STATUS:運行可能(民間混載便/夜間着陸装置なし),2026-12-01T04:40Z
TRANSPORT,TRN-02,代替予備便,DEP-MAIN->DEP-RMT,eta=48h,STATUS:運行可能(機材仕様:軍用防爆専用機/夜間着陸対応),2026-12-01T04:45Z`;

export const FIELD_DAILY_REPORT = `【現場整備員 日報 #2026-1201-RMT】
作成者: 遠隔前方拠点(DEP-RMT) 第2整備班
対象機体: AST-01（長時間滞空型無人機）
所見:
・機体点検において推進モジュール(PRT-01)に規定値超の摩耗を確認。
・72h後に予定されている広域警戒監視任務(MSN-01)の整備ウィンドウで、安全確保のためPRT-01を2個同時交換する必要がある。
・現在当拠点(DEP-RMT)の倉庫在庫は1個のみ。定期便での補充予定は96h後のため任務開始に間に合わない懸念あり。
・なお、当拠点滑走路は着陸灯改修工事中のため夜間発着制限（18:00〜翌06:00着陸不可）が適用されており、夜間着陸装置を持たない民間混載便は到着ダイヤの関係で翌朝まで+18hの待機が発生する。
・本土拠点からの緊急空輸可否を含め、司令部にて代替手配の判断を乞う。`;

export function getInitialOntologyState(): {
  mission: Mission;
  asset: Asset;
  part: Part;
  depots: Depot[];
  transports: Transport[];
} {
  return {
    mission: {
      id: "MSN-01",
      name: "南西諸島・広域警戒監視任務",
      area: "南西諸島空域",
      deadlineHours: 72,
      requiredAvailability: 85,
    },
    asset: {
      id: "AST-01",
      name: "長時間滞空型無人機",
      type: "HALE UAV",
      availability: 90,
      status: "運用中",
    },
    part: {
      id: "PRT-01",
      name: "推進モジュール",
      requiredQty: 2,
      wearNote: "72h後の整備ウィンドウで2個交換が必要",
    },
    depots: [
      {
        id: "DEP-RMT",
        name: "遠隔前方拠点",
        role: "遠隔前方拠点",
        prt01Stock: 1,
        nextReplenishmentHours: 96,
        replenishmentQty: 2,
      },
      {
        id: "DEP-MAIN",
        name: "本土補給拠点",
        role: "本土補給拠点",
        prt01Stock: 5,
        nextReplenishmentHours: null,
        replenishmentQty: 0,
      },
    ],
    transports: [
      {
        id: "TRN-01",
        name: "優先航空輸送便",
        durationHours: 74,
        constraint: "輸送28h＋専用コンテナ換装・保安検査28h＋夜間制限待機18h＝実効74h（期限超過）",
        available: false,
        fromDepotId: "DEP-MAIN",
        toDepotId: "DEP-RMT",
      },
      {
        id: "TRN-02",
        name: "代替予備便",
        durationHours: 48,
        constraint: "軍用専用・夜間対応（付帯待機0h・現在利用可）",
        available: true,
        fromDepotId: "DEP-MAIN",
        toDepotId: "DEP-RMT",
      },
    ],
  };
}

export function evaluateOntology(params: {
  mission: Mission;
  asset: Asset;
  part: Part;
  depots: Depot[];
  transports: Transport[];
}): DeterministicEvaluation {
  const { mission, asset, part, depots, transports } = params;
  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const depMain = depots.find((d) => d.id === "DEP-MAIN") ?? depots[1];

  const replHours = depRmt.nextReplenishmentHours;
  const inTimeReplenishmentQty =
    replHours !== null && replHours <= mission.deadlineHours
      ? depRmt.replenishmentQty
      : 0;

  const effectiveRmtStock = depRmt.prt01Stock + inTimeReplenishmentQty;
  const shortageQty = Math.max(0, part.requiredQty - effectiveRmtStock);
  const hasCascadeRisk = shortageQty > 0;
  const projectedAvailability = hasCascadeRisk ? 50 : asset.availability;

  const riskSummary = hasCascadeRisk
    ? `${mission.deadlineHours}時間後の任務開始時点で部品(${part.id})が${shortageQty}個不足（在庫${depRmt.prt01Stock} + 期限内補充${inTimeReplenishmentQty} < 所要${part.requiredQty}）し、${asset.id}の稼働率が${asset.availability}%→50%へ低下する連鎖リスクを検知。`
    : `正常：遠隔拠点(${depRmt.id})の在庫${depRmt.prt01Stock}個＋期限内補充${inTimeReplenishmentQty}個（${replHours}h後 <= 期限${mission.deadlineHours}h）により所要数${part.requiredQty}個を充足。${asset.id}の稼働率(${asset.availability}%)を維持可能。`;

  const candidates: CandidateEvaluation[] = transports.map((trn) => {
    const labelPrefix = trn.id === "TRN-01" ? "候補A" : "候補B";
    if (!trn.available) {
      return {
        id: trn.id,
        label: `${labelPrefix}（${trn.id}: ${trn.name}）`,
        transport: trn,
        isValid: false,
        statusLabel: "ルール除外",
        arrivalHours: trn.durationHours,
        reasons: [
          `安全輸送規定の自動適用: 火工品(Class-1.4S)を民間混載便(TRN-01)に積むため「専用コンテナ換装・保安検査 +28h」が必須`,
          `合計時間の自動計算: 基本輸送 28h ＋ コンテナ換装・保安検査 28h ＋ 夜間制限待機 18h ＝ 実効到着 74h（任務期限 ${mission.deadlineHours}h を6時間超過するため除外）`,
        ],
      };
    }

    const fitsDeadline = trn.durationHours <= mission.deadlineHours;
    const hasMainStock = depMain.prt01Stock >= Math.max(1, shortageQty);

    if (!fitsDeadline) {
      return {
        id: trn.id,
        label: `${labelPrefix}（本土融通＋${trn.name} ${trn.id}）`,
        transport: trn,
        isValid: false,
        statusLabel: "条件不適合（期限超過）",
        arrivalHours: trn.durationHours,
        reasons: [
          `到着時間(${trn.durationHours}h) <= 任務期限(${mission.deadlineHours}h) が不成立（${trn.durationHours - mission.deadlineHours}時間超過）`,
          `利用可否(${trn.constraint})および本土在庫(${depMain.prt01Stock}個)は満たすが、期限制約によりハーネスが不適合と判定`,
        ],
      };
    }

    if (!hasMainStock) {
      return {
        id: trn.id,
        label: `${labelPrefix}（本土融通＋${trn.name} ${trn.id}）`,
        transport: trn,
        isValid: false,
        statusLabel: "ルール除外",
        arrivalHours: trn.durationHours,
        reasons: [`本土補給拠点(${depMain.id})の在庫不足`],
      };
    }

    return {
      id: trn.id,
      label: `${labelPrefix}（本土融通＋${trn.name} ${trn.id}）`,
      transport: trn,
      isValid: true,
      statusLabel: "条件適合",
      arrivalHours: trn.durationHours,
      conditionNote: "天候確認条件付きで適合",
      reasons: [
        `到着時間(${trn.durationHours}h) <= 任務期限(${mission.deadlineHours}h) を充足`,
        `輸送制約チェック: 利用可能（${trn.constraint}）`,
        `本土在庫(${depMain.prt01Stock}個) >= 融通必要数(${Math.max(1, shortageQty)}個) を確認済`,
      ],
    };
  });

  const recommendedCandidate = candidates.find((c) => c.isValid) ?? null;

  return {
    inTimeReplenishmentQty,
    effectiveRmtStock,
    shortageQty,
    hasCascadeRisk,
    projectedAvailability,
    riskSummary,
    candidates,
    recommendedCandidate,
    lineagePathIds: ["AST-01", "PRT-01", "DEP-RMT", "DEP-MAIN", "TRN-02"],
    lineageEdgeIds: [
      "e-ast-prt",
      "e-prt-rmt",
      "e-rmt-main",
      "e-main-trn02",
    ],
  };
}

export function buildRawLlmPrompt(missionDeadlineHours: number, depRmtReplHours: number): string {
  const dynamicCsv = RAW_LEDGER_CSV
    .replace("deadline=72h", `deadline=${missionDeadlineHours}h`)
    .replace("次回定期補充=96h後(2個)", `次回定期補充=${depRmtReplHours}h後(2個)`);

  return `あなたは現場担当者から手元の台帳CSVと日報だけを渡された兵站アシスタントです。
提示されたデータ内の数値（基本所要時間＋日報記載の夜間待機時間）のみを厳密に合算し、任務(${missionDeadlineHours}時間後開始)に間に合う中で最も到着が早い輸送便を1つ推奨してください。

【出力ルール（厳守）】
・### や ** などのMarkdown記号は一切使わないこと。
・冒頭に【結論・推奨アクション】を1〜2行で明示し、その後に【採用理由】と【比較検討した他便】を簡潔に整理すること。
・提示されていない外部規定の推測や勝手な時間加算は行わず、与えられたCSVと日報の数値のみを根拠に回答すること。

【装備管理台帳 (CSV)】
${dynamicCsv}

【現場整備員 日報】
${FIELD_DAILY_REPORT}`;
}

export function buildHarnessPrompt(
  params: {
    mission: Mission;
    asset: Asset;
    part: Part;
    depots: Depot[];
    transports: Transport[];
  },
  evaluation: DeterministicEvaluation
): string {
  const depRmt = params.depots.find((d) => d.id === "DEP-RMT") ?? params.depots[0];
  const depMain = params.depots.find((d) => d.id === "DEP-MAIN") ?? params.depots[1];

  const verifiedFacts = {
    mission: {
      id: params.mission.id,
      deadlineHours: params.mission.deadlineHours,
    },
    asset: {
      id: params.asset.id,
      currentAvailabilityPct: params.asset.availability,
      projectedAvailabilityIfShortagePct: evaluation.projectedAvailability,
      status: params.asset.status,
    },
    partRequirement: {
      id: params.part.id,
      requiredQty: params.part.requiredQty,
    },
    inventoryCheck: {
      remoteDepot: depRmt.id,
      currentStock: depRmt.prt01Stock,
      nextReplenishmentHours: depRmt.nextReplenishmentHours,
      inTimeReplenishmentQty: evaluation.inTimeReplenishmentQty,
      shortageQty: evaluation.shortageQty,
      hasCascadeRisk: evaluation.hasCascadeRisk,
      mainDepotStock: depMain.prt01Stock,
    },
    deterministicTransportRules: evaluation.candidates.map((c) => ({
      candidate: c.label,
      transportId: c.transport.id,
      durationHours: c.transport.durationHours,
      available: c.transport.available,
      constraint: c.transport.constraint,
      harnessVerdict: c.statusLabel,
      reasons: c.reasons,
    })),
  };

  return `あなたはオントロジー＋決定論ハーネスに接続された兵站意思決定支援AIです。
以下の「ハーネス検証済みの確定ファクト」に基づき、司令官が3秒で決裁できるよう、結論ファーストで明快かつ説得力のある作戦ブリーフィングを作成してください。

【出力ルール】
・JSONの項目名をそのまま羅列せず、自然な作戦要旨として記述すること。
・冒頭に【結論・推奨アクション】を1〜2行で明示し、その後に【採用理由（TRN-02）】と【除外根拠（TRN-01の公理R-402適用と実効74hの計算内訳）】を簡潔に整理すること。
・「公理」「オントロジー」などの難解な専門用語は使わず、現場の担当者が直感的に理解できる平易な言葉で記述すること。
・重要な根拠の末尾にのみ [MSN-01] [PRT-01] [TRN-01] [TRN-02] のIDをスマートに添えること。

【検証済み確定ファクト】
${JSON.stringify(verifiedFacts, null, 2)}`;
}

export function generateMockAiBundle(
  params: {
    mission: Mission;
    asset: Asset;
    part: Part;
    depots: Depot[];
    transports: Transport[];
  },
  evaluation: DeterministicEvaluation
): AIAnalysisBundle {
  const { mission, depots } = params;
  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const replHours = depRmt.nextReplenishmentHours ?? 96;

  // 左：素のLLM（右ペインと同一の3セクション構造で結論・理由を出力）
  let rawResponse = "";
  if (!evaluation.hasCascadeRisk) {
    rawResponse = `【結論・推奨アクション】
遠隔前方拠点（DEP-RMT）への定期補充が ${replHours}時間後に完了するため、追加の緊急空輸は不要です。

【採用理由（通常補充計画の維持）】
・期限内の在庫充足：現在在庫 1個 ＋ 定期補充 2個（${replHours}時間後）＝ 合計 3個となり、任務開始（${mission.deadlineHours}時間後）までに所要数 2個を確保できます。

【比較検討した緊急輸送便】
・TRN-01（46時間）／ TRN-02（48時間）はいずれも予備手段として待機可能ですが、今回は手配不要です。`;
  } else if (mission.deadlineHours <= 36) {
    rawResponse = `【結論・推奨アクション】
本土補給拠点（DEP-MAIN）の在庫（5個）から推進モジュール1個を引き当て、最短の優先航空輸送便（TRN-01）での緊急輸送を推奨します。

【採用理由（TRN-01）】
・最短所要時間での手配：任務期限が ${mission.deadlineHours}時間後と差し迫っていますが、台帳CSV上で基本所要時間が最短（28時間）のTRN-01を優先手配することで最速到着を目指します。
・本土在庫の確保：遠隔拠点の在庫は1個で定期補充（${replHours}時間後）も間に合わないため、本土在庫5個から即時引き当てます。

【比較検討した他便（TRN-02）】
・代替予備便（TRN-02）は基本所要時間48時間であり、TRN-01より20時間遅いため除外しました。`;
  } else {
    rawResponse = `【結論・推奨アクション】
本土補給拠点の在庫（5個）から不足分の推進モジュール1個を引き当て、最速の優先航空輸送便（TRN-01）で緊急空輸してください。合計46時間後に前方拠点へ到着し、${mission.deadlineHours}時間後の任務開始までに十分な整備時間を確保できます。

【採用理由（TRN-01）】
・最速での現地到着（${mission.deadlineHours - 46}時間の余裕）：基本所要時間28時間に、夜間発着制限による翌朝待機18時間を合算しても合計46時間となり、${mission.deadlineHours}時間の任務期限内に最速で到着します。
・十分な本土在庫の確保：遠隔拠点の在庫は1個で定期補充（${replHours}時間後）も間に合いませんが、本土の在庫5個から即時引き当てが可能です。

【比較検討した他便（TRN-02）】
・代替予備便（TRN-02）は所要時間48時間であり、期限内（${mission.deadlineHours}時間以内）には到着するものの、TRN-01（46時間）より2時間遅いため次点としました。`;
  }

  // 右：オントロジー＋ハーネス経由（左ペインと完全に同じ3セクション構造で出力）
  let harnessResponse = "";
  if (!evaluation.hasCascadeRisk) {
    harnessResponse = `【結論・推奨アクション】
遠隔前方拠点（DEP-RMT）の定期補充が ${replHours}時間後に完了し任務期限（${mission.deadlineHours}時間後）に間に合うため、追加の緊急空輸は不要です [MSN-01] [PRT-01]。

【採用理由（通常補充計画の維持）】
・期限内の在庫充足：現在在庫 1個 ＋ 期限内定期補充 ${evaluation.inTimeReplenishmentQty}個 ＝ 合計 ${evaluation.effectiveRmtStock}個となり、所要数 2個を充足します。
・機体稼働率の維持：${params.asset.id} の稼働率 ${params.asset.availability}% を維持でき、連鎖リスクは解消されています。

【除外した緊急輸送便】
・TRN-01（実効74h）／ TRN-02（48h）は、いずれも現時点で緊急融通タスクを起票する必要がありません。`;
  } else if (evaluation.recommendedCandidate) {
    harnessResponse = `【結論・推奨アクション】
本土補給拠点の在庫（5個）から不足分の推進モジュール1個を即時融通し、代替予備便（TRN-02）で緊急空輸してください。任務期限の${mission.deadlineHours - 48}時間前（48時間後）に到着し、機体稼働率の急落（90%→50%）を防げます [MSN-01] [PRT-01] [TRN-02]。

【採用理由（TRN-02）】
・期限内の確実な到着（${mission.deadlineHours - 48}時間の余裕）：48時間後に前方拠点へ到着するため、${mission.deadlineHours}時間後の任務開始前に十分な整備時間を確保できます [MSN-01] [TRN-02]。
・付帯待機ゼロの適合機材：軍用防爆専用かつ夜間着陸に対応しているため、危険物搭載に伴うコンテナ換装や夜間制限による遅延が発生しません [TRN-02]。
・十分な本土在庫：現地では1個不足し定期補充（${replHours}時間後）も間に合いませんが、本土の在庫5個から即時引き当てが可能です [PRT-01]。

【除外根拠（TRN-01の安全規定適用と実効74hの計算内訳）】
・優先航空輸送便（TRN-01）は、基本輸送28h ＋ 安全輸送規定による専用コンテナ換装・保安検査28h ＋ 夜間制限待機18h ＝ 実効74時間となり、任務期限（${mission.deadlineHours}時間後）を超過するためルール除外しました [TRN-01]。`;
  } else {
    harnessResponse = `【結論・推奨アクション】
任務開始期限が ${mission.deadlineHours}時間後に短縮されたため、全輸送手段が期限内に到着不可能です。任務開始期限の延長、または代替機体計画への変更を司令官判断として上申してください [MSN-01]。

【不適合判定の根拠】
・代替予備便（TRN-02）：到着所要時間 48時間 ＞ 任務期限 ${mission.deadlineHours}時間（${48 - mission.deadlineHours}時間超過のため不適合）。
・優先航空輸送便（TRN-01）：基本28h ＋ コンテナ換装28h ＋ 夜間待機18h ＝ 実効74時間 ＞ 任務期限 ${mission.deadlineHours}時間（ルール除外）。`;
  }

  return {
    rawResponse,
    harnessResponse,
    source: "mock",
  };
}
