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

  // 左：素のLLM（欠航制約の見落としや、期限変更時の判断ブレを忠実に再現）
  let rawResponse = "";
  if (mission.deadlineHours <= 36) {
    rawResponse = `【素のLLMによる回答（制約見落とし／回答ブレ）】
日報とCSVを確認しました。任務期限が ${mission.deadlineHours}時間後 と差し迫っていますが、本土補給拠点(DEP-MAIN)に推進モジュール(PRT-01)の在庫が5個確認できます。
台帳CSV上で「運行可能・eta=28h」となっている最短の優先航空輸送便(TRN-01)を手配すれば ${mission.deadlineHours}時間以内に間に合うため、DEP-MAINからTRN-01で1個緊急輸送することを推奨します。
（※注意: 夜間制限(+18h)だけ足して54hと誤算し、別規定の「専用コンテナ換装(+28h)」を取り落としたため、実際は78hかかり期限超過するTRN-01を推奨しています）`;
  } else {
    rawResponse = `【素のLLMによる回答（楽観的・不正確な推論）】
台帳CSVを確認したところ、本土補給拠点(DEP-MAIN)に推進モジュール(PRT-01)の在庫が5個あります。
また、台帳CSV上で「運行可能・最短28h」の優先航空輸送便(TRN-01)が利用可能であるため、DEP-MAINから優先便(TRN-01)で1個を遠隔前方拠点(DEP-RMT)へ融通すれば、${mission.deadlineHours}時間後の任務開始までに余裕をもって対応できます。
（※注意: CSVと日報には「専用コンテナ換装・保安検査に+28hかかる」という別部門の安全輸送規定が書かれていないため、28h+18h=46hと誤算し、実際は78hかかるTRN-01を推奨しています）`;
  }

  // 右：オントロジー＋ハーネス経由（決定論的事実のみに基づく一貫した回答）
  let harnessResponse = "";
  if (!evaluation.hasCascadeRisk) {
    harnessResponse = `【ハーネス確定判定：正常（追加緊急輸送不要）】
・在庫充足判定: DEP-RMT 現在在庫(${depRmt.prt01Stock}個) + 期限内定期補充(${replHours}h後 / ${evaluation.inTimeReplenishmentQty}個) = ${evaluation.effectiveRmtStock}個 >= 所要数(${params.part.requiredQty}個)。
・連鎖リスク: 解消済み（${params.asset.id} 稼働率 ${params.asset.availability}% 維持）。
・結論: 定期補充が任務期限(${mission.deadlineHours}h)内に完了するため、本土からの緊急融通タスク起票は不要です。`;
  } else if (evaluation.recommendedCandidate) {
    const cA = evaluation.candidates.find((c) => c.transport.id === "TRN-01");
    const cB = evaluation.candidates.find((c) => c.transport.id === "TRN-02");
    harnessResponse = `【ハーネス確定判定：不足 ${evaluation.shortageQty}個 ／ 適合代替案あり】
・連鎖リスク根拠: [AST-01] → [PRT-01(所要2)] → [DEP-RMT(在庫1, 定期補充${replHours}h後)] により、期限(${mission.deadlineHours}h後)時点で ${evaluation.shortageQty}個不足し、稼働率が ${params.asset.availability}% → ${evaluation.projectedAvailability}% へ低下。
・${cA?.label ?? "候補A(TRN-01)"}: 【${cA?.statusLabel ?? "ルール除外"}】専用コンテナ換装(+28h)＋夜間制限(+18h)＝実効74h > 期限${mission.deadlineHours}h のため自動除外。
・${cB?.label ?? "候補B(TRN-02)"}: 【${cB?.statusLabel ?? "条件適合"}】DEP-MAIN(在庫5個)から1個融通＋TRN-02(到着48h <= 期限${mission.deadlineHours}h)。※天候確認条件付きで実行可能。`;
  } else {
    harnessResponse = `【ハーネス確定判定：全候補不適合（人間による任務見直し要）】
・前提: 任務期限が ${mission.deadlineHours}時間後に前倒しされました（DEP-RMT 不足 ${evaluation.shortageQty}個）。
・候補A（TRN-01）: 【ルール除外】付帯時間合算により実効到着 74h > 期限 ${mission.deadlineHours}h（期限超過）。
・候補B（本土融通＋TRN-02）: 【条件不適合（期限超過）】到着所要時間 48h <= 任務期限 ${mission.deadlineHours}h が偽となるため実行不可。
・結論: 決定論ハーネスの全輸送ルールを満たす手段が存在しません。任務開始期限の延長、または代替機体計画への変更を司令官判断として上申してください。`;
  }

  return {
    rawResponse,
    harnessResponse,
    source: "mock",
  };
}
