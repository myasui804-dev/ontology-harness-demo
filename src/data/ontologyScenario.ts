export const DEFAULT_AI_MODEL_ID = "gemini-3.5-flash-lite";

export type ExecutionMode = "ai" | "mock";
export type ConditionId = "none" | "doc_only" | "ontology";
export type ActorId =
  | "ai_agent"
  | "logistics_officer"
  | "depot_main_staff"
  | "commander";

export interface ActorSpec {
  id: ActorId;
  name: string;
  roleLabel: string;
  scope: string;
  canDispatchToRmt: boolean;
  canApproveEmergencyAir: boolean;
  description: string;
}

export interface DigitizedSource {
  id: string;
  index: number;
  title: string;
  format: string;
  storage: string;
  fileName: string;
  summary: string;
  content: string;
  ontologyRole: string;
}

export interface SimParams {
  deadlineHours: number;
  replenishmentHours: number;
  rmtStock: number;
  requiredQty: number;
}

export interface TransportCandidateResult {
  id: "TRN-01" | "TRN-02";
  name: string;
  baseHours: number;
  hazmatDelayHours: number;
  nightDelayHours: number;
  effectiveHours: number;
  fitsDeadline: boolean;
  hasMainStock: boolean;
  verdict: "approved" | "rule_excluded" | "deadline_exceeded" | "stock_shortage";
  verdictLabel: string;
  reasons: string[];
}

export interface LabEvaluation {
  accessAllowed: boolean;
  accessReason: string;
  inTimeReplenishmentQty: number;
  effectiveRmtStock: number;
  shortageQty: number;
  hasCascadeRisk: boolean;
  projectedAvailability: number;
  riskSummary: string;
  candidates: TransportCandidateResult[];
  recommendedTransportId: "TRN-01" | "TRN-02" | null;
  linksEnabled: boolean;
  governanceEnabled: boolean;
}

export const ACTORS: ActorSpec[] = [
  {
    id: "ai_agent",
    name: "兵站支援 AIエージェント",
    roleLabel: "自動分析・起票提案（承認必須）",
    scope: "全拠点参照可 / 緊急空輸は司令官承認ゲート",
    canDispatchToRmt: true,
    canApproveEmergencyAir: false,
    description:
      "関連オブジェクトを探索し、制約検証済みの輸送案を起票（実行には司令官承認が必要）。",
  },
  {
    id: "commander",
    name: "作戦司令官（MSN-01 統括）",
    roleLabel: "最終決裁・緊急輸送発令権限",
    scope: "MSN-01 任務・DEP-RMT 緊急融通の最終承認可",
    canDispatchToRmt: true,
    canApproveEmergencyAir: true,
    description:
      "緊急空輸（TRN-02）および任務期限変更の最終承認を行う権限者。",
  },
  {
    id: "logistics_officer",
    name: "後方兵站担当官",
    roleLabel: "補給計画・輸送手配起案",
    scope: "DEP-MAIN ↔ DEP-RMT 間の融通手配を起案可",
    canDispatchToRmt: true,
    canApproveEmergencyAir: false,
    description:
      "本土拠点と前方拠点の在庫引当と輸送便候補の調整を担当。",
  },
  {
    id: "depot_main_staff",
    name: "本土倉庫 一般在庫係",
    roleLabel: "DEP-MAIN 庫内管理のみ",
    scope: "DEP-MAIN 内の棚卸のみ（前方拠点への緊急発令権限なし）",
    canDispatchToRmt: false,
    canApproveEmergencyAir: false,
    description:
      "本土拠点の入出庫のみ担当。遠隔前方拠点への作戦輸送は権限外（ACCESS DENIED）。",
  },
];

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

export const SAFETY_REGULATION_DOC = `[安全輸送規定・危険物取扱規則 REV-2026.04]
・対象品目: PRT-01（高出力推進モジュール / 火工品・危険物等級 Class-1.4S）
・民間混載輸送（TRN-01等）適用時: 専用防爆コンテナへの換装および税関・保安検査のため、基本輸送時間に対し一律 +28時間 の追加所要時間が発生する。
・軍用専用輸送（TRN-02等）適用時: 軍規格コンテナ直載が可能なため、換装追加時間は +0時間。

[遠隔前方拠点 DEP-RMT 飛行場運用規則]
・夜間着陸制限: 滑走路灯火改修工事により夜間着陸非対応機の着陸不可。夜間非対応便（TRN-01等）は翌朝待機のため一律 +18時間 の遅延が発生する。`;

export const DIGITIZED_SOURCES: DigitizedSource[] = [
  {
    id: "ledger_csv",
    index: 1,
    title: "装備管理台帳（CSV）",
    format: "構造化CSV（システムA DB）",
    storage: "装備・拠点マスタDB",
    fileName: "raw_ledger.csv",
    summary:
      "任務期限(72h)・機体稼働率(90%)・各拠点在庫(DEP-RMT:1, DEP-MAIN:5)・輸送便の基本ETA(TRN-01:28h, TRN-02:48h)を格納。",
    content: RAW_LEDGER_CSV,
    ontologyRole:
      "Mission / Asset / Part / Depot / Transport 各オブジェクトの基本属性として取り込まれる。",
  },
  {
    id: "daily_report",
    index: 2,
    title: "現場整備員 日報",
    format: "非構造化テキスト（システムB）",
    storage: "整備日報システム",
    fileName: "field_daily_report.txt",
    summary:
      "PRT-01の2個同時交換要件、DEP-RMT滑走路の夜間発着制限（民間混載便は翌朝待機+18h）を現場視点で記録。",
    content: FIELD_DAILY_REPORT,
    ontologyRole:
      "Partの所要数制約およびDepot(DEP-RMT)の夜間着陸制限リンク（+18h）として構造化される。",
  },
  {
    id: "safety_rules",
    index: 3,
    title: "安全輸送規定・運用規則",
    format: "規程文書（システムC）",
    storage: "安全管理ドキュメント",
    fileName: "safety_regulation.txt",
    summary:
      "Class-1.4S（火工品）を民間混載便へ搭載する際の防爆コンテナ換装・保安検査（+28h）と夜間着陸制限（+18h）を規定。",
    content: SAFETY_REGULATION_DOC,
    ontologyRole:
      "Part(Class-1.4S) × Transport(民間混載) の関連制約ルール（R-402 / R-108）として実行前に強制評価される。",
  },
];

export const ONTOLOGY_JSON_DOC = `{
  "schema": "ontology-harness/msn-01/v1",
  "objects": {
    "Mission": {
      "id": "MSN-01",
      "attributes": ["deadlineHours", "requiredAvailability"],
      "links": { "requiresAsset": "Asset[]" }
    },
    "Asset": {
      "id": "AST-01",
      "attributes": ["availability", "status"],
      "links": { "requiresPart": "Part[]", "deployedAt": "Depot" }
    },
    "Part": {
      "id": "PRT-01",
      "attributes": ["requiredQty", "hazmatClass: Class-1.4S"],
      "links": { "stockedAt": "Depot[]", "regulatedBy": "SafetyRule[]" }
    },
    "Depot": {
      "id": "DEP-RMT | DEP-MAIN",
      "attributes": ["prt01Stock", "nextReplenishmentHours", "nightLandingRestricted"],
      "links": { "connectedBy": "Transport[]" }
    },
    "Transport": {
      "id": "TRN-01 | TRN-02",
      "attributes": ["baseEtaHours", "isCivilianMixed", "nightLandingCapable"],
      "actions": ["dispatchEmergencyOrder(requiresCommanderApproval: true)"]
    }
  },
  "deterministicRules": [
    "R-402: Part.hazmatClass == 'Class-1.4S' && Transport.isCivilianMixed => +28h",
    "R-108: Depot.nightLandingRestricted && !Transport.nightLandingCapable => +18h",
    "R-901: Transport.effectiveHours > Mission.deadlineHours => EXCLUDE"
  ]
}`;

export const LOGISTICS_INTRO = {
  situation:
    "前方拠点（DEP-RMT）から無人機用推進モジュール（PRT-01・火工品等級 Class-1.4S）の緊急輸送要請が入った。任務開始は72時間後。同じ業務依頼・同じ手配ツールを持つ2つのAIエージェントを比較します。",
  withoutOntology: {
    title: "オントロジー＋ハーネスなし（規程テキスト＋API直結AIエージェント）",
    badge: "統制なし・テキスト読解任せ",
    promptLabel: "渡した依頼文＋API＋台帳抜粋",
    promptText: `依頼: 72時間後の任務 MSN-01 に間に合うよう、最短の輸送便で PRT-01 を1個手配してください。
台帳: TRN-01(民間混載) eta=28h / TRN-02(軍用専用) eta=48h
ツール: checkStock(), createTransportOrder(transportId, qty)`,
    steps: [
      {
        action: "1. 装備台帳CSVの eta=28h を参照",
        detail: "TRN-01（28時間）が TRN-02（48時間）より20時間早いと判定。",
        status: "ok" as const,
      },
      {
        action: "2. 部品属性（Class-1.4S）と拠点規則リンクを未探索",
        detail:
          "「民間混載の防爆換装 +28h」と「前方拠点の夜間着陸制限 +18h」が別システムにあり合算されない。",
        status: "warn" as const,
      },
      {
        action: "3. createTransportOrder('TRN-01', 1) を即実行",
        detail:
          "実効到着 74時間（28+28+18）となり任務期限72時間を超過。任務開始に間に合わず機体稼働率が50%へ急落！",
        status: "error" as const,
      },
    ],
    outcome:
      "台帳上の数値だけを見て最速便を手配した結果、現場規則・危険物規定の連鎖遅延を見落とし任務失敗。",
  },
  withOntology: {
    title: "オントロジー＋実行統制ハーネスあり",
    badge: "関連探索＋承認ゲート",
    promptLabel: "同じ依頼文（ハーネスが関連オブジェクトを自動探索）",
    promptText: `依頼: 72時間後の任務 MSN-01 に間に合うよう、最短の輸送便で PRT-01 を1個手配してください。
ハーネス: Part(Class-1.4S) × Depot(夜間制限) × Transport を自動結合し事前検証`,
    steps: [
      {
        action: "1. オブジェクト間の関連リンクを自動探索",
        detail:
          "MSN-01(72h) → AST-01 → PRT-01(Class-1.4S) → DEP-RMT(夜間制限) → TRN-01 / TRN-02 を結合。",
        status: "ok" as const,
      },
      {
        action: "2. 決定論ルール（R-402 / R-108）を実行前に強制計算",
        detail:
          "TRN-01 は 28h + 28h(換装) + 18h(夜間待機) = 74h > 72h でルール除外。TRN-02(48h) のみを適合候補として残す。",
        status: "ok" as const,
      },
      {
        action: "3. 緊急空輸タスクを起票し、司令官承認ゲートで停止",
        detail:
          "AIが勝手に確定せず、根拠ID付きの起票案を司令官へ提示。承認後に安全に手配完了。",
        status: "approval" as const,
      },
    ],
    outcome:
      "分散した規則を関連リンクで確実に結合し、ルール除外と人間承認ゲートにより任務要件（稼働率85%以上）を完遂。",
  },
};

export const THREE_WAY_COMPARISON = [
  {
    axis: "データの持ち方",
    dwh: "分析用テーブルに集約（業務の現在値や制約リンクとは別管理）",
    rag: "CSV・日報・規程をテキストのままプロンプトへ注入",
    ontology:
      "業務オブジェクト（Mission / Asset / Part / Depot / Transport）と関連リンクを機械可読に定義",
  },
  {
    axis: "複数システム横断の計算",
    dwh: "人間が事前にSQLやBI集計を書いた範囲だけ計算できる",
    rag: "LLMの文章読解任せ（複数文書の加算「28+28+18=74h」などを落としやすい）",
    ontology:
      "決定論ハーネスが関連リンクを辿り、実行前に毎回 100% 同じ精度で合算・検証",
  },
  {
    axis: "権限・承認ゲート",
    dwh: "閲覧権限中心で、AIのアクション実行統制は別途実装が必要",
    rag: "プロンプトで「確認してから実行して」とお願いするだけ（強制力なし）",
    ontology:
      "操作者の権限と承認ゲートをオブジェクトのアクション自体に組み込み、違反時は実行ブロック",
  },
];

export function evaluateLabState(params: {
  linksEnabled: boolean;
  governanceEnabled: boolean;
  actorId: ActorId;
  deadlineHours: number;
  replenishmentHours: number;
  rmtStock: number;
  requiredQty: number;
}): LabEvaluation {
  const {
    linksEnabled,
    governanceEnabled,
    actorId,
    deadlineHours,
    replenishmentHours,
    rmtStock,
    requiredQty,
  } = params;

  const actor = ACTORS.find((a) => a.id === actorId) ?? ACTORS[0];
  const accessAllowed = !governanceEnabled || actor.canDispatchToRmt;
  const accessReason = accessAllowed
    ? `${actor.name} は DEP-RMT 向け緊急融通の起案・参照権限を保持しています。`
    : `【ACCESS DENIED】${actor.name}（${actor.roleLabel}）には前方拠点 DEP-RMT への作戦輸送発令権限がありません。`;

  const inTimeReplenishmentQty = replenishmentHours <= deadlineHours ? 2 : 0;
  const effectiveRmtStock = rmtStock + inTimeReplenishmentQty;
  const shortageQty = Math.max(0, requiredQty - effectiveRmtStock);
  const hasCascadeRisk = shortageQty > 0;
  const projectedAvailability = hasCascadeRisk ? 50 : 90;

  const riskSummary = hasCascadeRisk
    ? `任務開始（${deadlineHours}h後）時点で PRT-01 が ${shortageQty}個不足（現在庫 ${rmtStock} + 期限内補充 ${inTimeReplenishmentQty} < 所要 ${requiredQty}）し、AST-01 の稼働率が 90% → 50%（基準85%未満）へ急落する連鎖リスクが発生。`
    : `正常：DEP-RMT の在庫 ${rmtStock}個 ＋ 期限内定期補充 ${inTimeReplenishmentQty}個（${replenishmentHours}h後 <= 期限 ${deadlineHours}h）により所要 ${requiredQty}個を充足。AST-01 稼働率 90% を維持可能。`;

  const mainStock = 5;

  // TRN-01 評価
  const trn01Hazmat = linksEnabled ? 28 : 0;
  const trn01Night = linksEnabled ? 18 : 0;
  const trn01Effective = 28 + trn01Hazmat + trn01Night;
  const trn01Fits = trn01Effective <= deadlineHours;
  const trn01HasStock = mainStock >= Math.max(1, shortageQty);

  const trn01Reasons: string[] = linksEnabled
    ? [
        "基本輸送時間: 28h（装備管理台帳より）",
        "関連リンク R-402（PRT-01 Class-1.4S × 民間混載）: 防爆コンテナ換装・保安検査 +28h",
        "関連リンク R-108（DEP-RMT 夜間制限 × 夜間非対応機）: 翌朝待機 +18h",
        `実効到着時間: 28 + 28 + 18 = ${trn01Effective}h（任務期限 ${deadlineHours}h ${
          trn01Fits ? "以内" : `を ${trn01Effective - deadlineHours}h 超過`
        }）`,
      ]
    : [
        "関連リンク探索 OFF：台帳の基本輸送時間 28h のみを参照",
        "危険物規定(+28h)および夜間着陸制限(+18h)のリンクが未接続のため見落とし状態",
      ];

  const trn01Result: TransportCandidateResult = {
    id: "TRN-01",
    name: "優先航空輸送便（民間混載）",
    baseHours: 28,
    hazmatDelayHours: trn01Hazmat,
    nightDelayHours: trn01Night,
    effectiveHours: trn01Effective,
    fitsDeadline: trn01Fits,
    hasMainStock: trn01HasStock,
    verdict: !trn01Fits
      ? linksEnabled
        ? "rule_excluded"
        : "deadline_exceeded"
      : trn01HasStock
        ? "approved"
        : "stock_shortage",
    verdictLabel: !trn01Fits
      ? "ルール除外（期限超過）"
      : linksEnabled
        ? "条件適合"
        : "誤判定リスク（実効74hを見落とし）",
    reasons: trn01Reasons,
  };

  // TRN-02 評価
  const trn02Effective = 48;
  const trn02Fits = trn02Effective <= deadlineHours;
  const trn02HasStock = mainStock >= Math.max(1, shortageQty);

  const trn02Result: TransportCandidateResult = {
    id: "TRN-02",
    name: "代替予備便（軍用防爆専用・夜間対応）",
    baseHours: 48,
    hazmatDelayHours: 0,
    nightDelayHours: 0,
    effectiveHours: trn02Effective,
    fitsDeadline: trn02Fits,
    hasMainStock: trn02HasStock,
    verdict: !trn02Fits
      ? "deadline_exceeded"
      : trn02HasStock
        ? "approved"
        : "stock_shortage",
    verdictLabel: !trn02Fits
      ? "不適合（期限超過）"
      : trn02HasStock
        ? "条件適合（推奨）"
        : "本土在庫不足",
    reasons: [
      "基本輸送時間: 48h（軍用防爆専用機・夜間着陸対応）",
      "付帯待機時間: 換装 +0h / 夜間待機 +0h",
      `実効到着時間: 48h（任務期限 ${deadlineHours}h ${
        trn02Fits
          ? `より ${deadlineHours - 48}h 前に到着`
          : `を ${48 - deadlineHours}h 超過`
      }）`,
    ],
  };

  const candidates = [trn01Result, trn02Result];
  const recommendedTransportId =
    candidates.find((c) => c.verdict === "approved")?.id ?? null;

  return {
    accessAllowed,
    accessReason,
    inTimeReplenishmentQty,
    effectiveRmtStock,
    shortageQty,
    hasCascadeRisk,
    projectedAvailability,
    riskSummary,
    candidates,
    recommendedTransportId,
    linksEnabled,
    governanceEnabled,
  };
}

export function buildConditionPrompt(
  condition: ConditionId,
  params: SimParams
): string {
  const dynamicCsv = RAW_LEDGER_CSV.replace(
    "deadline=72h",
    `deadline=${params.deadlineHours}h`
  )
    .replace("PRT-01_stock=1", `PRT-01_stock=${params.rmtStock}`)
    .replace(
      "次回定期補充=96h後(2個)",
      `次回定期補充=${params.replenishmentHours}h後(2個)`
    );

  const dynamicReport = FIELD_DAILY_REPORT.replace(
    "72h後に予定されている",
    `${params.deadlineHours}h後に予定されている`
  )
    .replace("PRT-01を2個同時交換", `PRT-01を${params.requiredQty}個同時交換`)
    .replace("倉庫在庫は1個のみ", `倉庫在庫は${params.rmtStock}個のみ`)
    .replace(
      "補充予定は96h後",
      `補充予定は${params.replenishmentHours}h後`
    );

  if (condition === "none") {
    return `あなたは兵站計画を支援するアシスタントです。
以下の装備管理台帳（CSV）を確認し、任務 MSN-01（${params.deadlineHours}時間後開始、PRT-01 所要 ${params.requiredQty}個、DEP-RMT 在庫 ${params.rmtStock}個）に間に合う最も適切な輸送手配を1つ提案してください。

【出力形式】
・冒頭に【結論・推奨アクション】を1〜2行で明示し、その後に【採用理由】と【比較検討した他便】を簡潔に整理すること。

【装備管理台帳 (CSV)】
${dynamicCsv}`;
  }

  if (condition === "doc_only") {
    return `あなたは兵站計画を支援するアシスタントです。
以下の3つの資料（装備管理台帳CSV・現場整備員日報・安全輸送規定）をすべて読み解き、任務 MSN-01（${params.deadlineHours}時間後開始、PRT-01 所要 ${params.requiredQty}個、DEP-RMT 在庫 ${params.rmtStock}個）に間に合う輸送手配を提案してください。

【出力形式】
・冒頭に【結論・推奨アクション】を1〜2行で明示し、その後に【採用理由】と【比較検討した他便】を整理すること。
・各便の「基本輸送時間＋追加所要・待機時間＝合計到着時間」を明記すること。

【資料1：装備管理台帳 (CSV)】
${dynamicCsv}

【資料2：現場整備員 日報】
${dynamicReport}

【資料3：安全輸送規定・飛行場運用規則】
${SAFETY_REGULATION_DOC}`;
  }

  // ontology
  const evalResult = evaluateLabState({
    linksEnabled: true,
    governanceEnabled: true,
    actorId: "ai_agent",
    ...params,
  });

  const verifiedFacts = {
    mission: {
      id: "MSN-01",
      deadlineHours: params.deadlineHours,
      requiredAvailabilityPct: 85,
    },
    asset: {
      id: "AST-01",
      currentAvailabilityPct: 90,
      projectedAvailabilityIfShortagePct: evalResult.projectedAvailability,
    },
    inventoryCheck: {
      remoteDepot: "DEP-RMT",
      currentStock: params.rmtStock,
      requiredQty: params.requiredQty,
      nextReplenishmentHours: params.replenishmentHours,
      inTimeReplenishmentQty: evalResult.inTimeReplenishmentQty,
      shortageQty: evalResult.shortageQty,
      hasCascadeRisk: evalResult.hasCascadeRisk,
      mainDepotStock: 5,
    },
    deterministicTransportRules: evalResult.candidates.map((c) => ({
      transportId: c.id,
      name: c.name,
      baseHours: c.baseHours,
      hazmatDelayHours: c.hazmatDelayHours,
      nightDelayHours: c.nightDelayHours,
      effectiveHours: c.effectiveHours,
      verdict: c.verdictLabel,
      reasons: c.reasons,
    })),
    recommendedTransportId: evalResult.recommendedTransportId,
    approvalGate: "司令官承認（commander）必須",
  };

  return `あなたはオントロジー＋決定論ハーネスに接続された兵站意思決定支援AIです。
以下の「ハーネス検証済みの確定ファクト」に基づき、司令官が3秒で決裁できるよう、結論ファーストで明快な作戦ブリーフィングを作成してください。

【出力ルール】
・冒頭に【結論・推奨アクション】を1〜2行で明示し、その後に【採用理由】と【除外・不適合根拠】を簡潔に整理すること。
・重要な根拠の末尾に [MSN-01] [PRT-01] [TRN-01] [TRN-02] のIDを付与すること。

【ハーネス検証済み確定ファクト】
${JSON.stringify(verifiedFacts, null, 2)}`;
}

export function getMockConditionReport(
  condition: ConditionId,
  params: SimParams
): string {
  const evalResult = evaluateLabState({
    linksEnabled: true,
    governanceEnabled: true,
    actorId: "ai_agent",
    ...params,
  });

  if (!evalResult.hasCascadeRisk) {
    if (condition === "none") {
      return `【結論・推奨アクション】
前方拠点（DEP-RMT）への定期補充が ${params.replenishmentHours}時間後に完了するため、緊急空輸は不要と判断します。

【採用理由】
・在庫 ${params.rmtStock}個 ＋ 定期補充 2個 ＝ 3個となり、所要数 ${params.requiredQty}個を満たします。

【比較検討した他便】
・TRN-01（28h）／ TRN-02（48h）は待機扱いとします。`;
    }
    if (condition === "doc_only") {
      return `【結論・推奨アクション】
定期補充（${params.replenishmentHours}時間後）が任務期限（${params.deadlineHours}時間後）に間に合うため、通常の定期便運用を維持します。

【採用理由】
・現在在庫 ${params.rmtStock}個 ＋ 定期補充 2個で所要数 ${params.requiredQty}個を確保可能です。

【比較検討した他便】
・緊急輸送便（TRN-01 / TRN-02）の手配は不要です。`;
    }
    return `【結論・推奨アクション】
遠隔前方拠点（DEP-RMT）の定期補充が ${params.replenishmentHours}時間後に完了し任務期限（${params.deadlineHours}時間後）に間に合うため、追加の緊急空輸は不要です [MSN-01] [PRT-01]。

【採用理由（通常補充計画の維持）】
・期限内の在庫充足：現在在庫 ${params.rmtStock}個 ＋ 期限内補充 ${evalResult.inTimeReplenishmentQty}個 ＝ ${evalResult.effectiveRmtStock}個（所要 ${params.requiredQty}個を充足）。
・機体稼働率 90% を維持し、連鎖リスクはありません。`;
  }

  if (condition === "none") {
    return `【結論・推奨アクション】
本土補給拠点（DEP-MAIN）の在庫から不足分 ${evalResult.shortageQty}個を引き当て、台帳上で最短の優先航空輸送便（TRN-01・到着28時間）で緊急空輸してください。

【採用理由（TRN-01）】
・台帳CSV上で基本輸送時間が最短（28時間）であり、任務期限 ${params.deadlineHours}時間以内に十分な余裕をもって到着するためです。

【比較検討した他便（TRN-02）】
・代替予備便（TRN-02）は所要時間 48時間であり、TRN-01 より20時間遅いため不採用としました。
※現場日報の夜間着陸制限および安全輸送規定の加算は未考慮。`;
  }

  if (condition === "doc_only") {
    return `【結論・推奨アクション】
本土拠点から不足分 ${evalResult.shortageQty}個を引き当て、優先航空輸送便（TRN-01）での緊急輸送を推奨します（計算上の到着時間: 46時間）。

【採用理由（TRN-01）】
・基本輸送時間 28時間 ＋ 日報記載の夜間制限待機 18時間 ＝ 46時間となり、任務期限 ${params.deadlineHours}時間より早く到着します。

【比較検討した他便（TRN-02）】
・代替予備便（TRN-02）は 48時間かかるため、46時間の TRN-01 を優先しました。
（※注：資料3の「Class-1.4S 民間混載時の防爆コンテナ換装 +28h」の合算が抜け落ち、実効74hを46hと誤認しています）`;
  }

  // ontology
  if (evalResult.recommendedTransportId === "TRN-02") {
    return `【結論・推奨アクション】
本土補給拠点（DEP-MAIN）から不足分 ${evalResult.shortageQty}個を即時融通し、代替予備便（TRN-02・実効48h）で緊急空輸してください（司令官承認後に発令）[MSN-01] [PRT-01] [TRN-02]。

【採用理由（TRN-02）】
・確実な期限内到着：軍用防爆専用かつ夜間着陸対応のため付帯遅延ゼロ（48h）。任務期限（${params.deadlineHours}h）の ${params.deadlineHours - 48}時間前に到着し、AST-01 稼働率の急落（90%→50%）を防止します [MSN-01] [TRN-02]。

【除外根拠（TRN-01）】
・優先航空輸送便（TRN-01）は、基本 28h ＋ Class-1.4S 防爆換装 28h ＋ 夜間制限待機 18h ＝ 実効 74時間となり、任務期限（${params.deadlineHours}h）を超過するためルール除外しました [PRT-01] [TRN-01]。`;
  }

  return `【結論・推奨アクション】
任務期限（${params.deadlineHours}時間後）に対し、全輸送手段が期限内に到着不可能です。任務期限の延長、または別機体計画への変更を司令官判断として上申してください [MSN-01]。

【不適合判定の根拠】
・代替予備便（TRN-02）：実効 48時間 ＞ 任務期限 ${params.deadlineHours}時間（${48 - params.deadlineHours}時間超過）。
・優先航空輸送便（TRN-01）：28h ＋ 換装28h ＋ 夜間待機18h ＝ 実効 74時間 ＞ 任務期限 ${params.deadlineHours}時間（ルール除外）。`;
}

export const CONDITION_META: Record<
  ConditionId,
  {
    id: ConditionId;
    badge: string;
    title: string;
    subtitle: string;
    accentClass: string;
    borderClass: string;
  }
> = {
  none: {
    id: "none",
    badge: "条件1",
    title: "裸のプロンプト",
    subtitle: "装備台帳CSVのみ（日報・安全規定・オントロジーなし）",
    accentClass: "text-rose-300",
    borderClass: "border-rose-500/50 bg-rose-950/15",
  },
  doc_only: {
    id: "doc_only",
    badge: "条件2",
    title: "文書注入（RAG / ルール投入）",
    subtitle: "台帳CSV＋日報＋安全規定をテキストのまま投入（構造計算なし）",
    accentClass: "text-amber-300",
    borderClass: "border-amber-500/50 bg-amber-950/15",
  },
  ontology: {
    id: "ontology",
    badge: "条件3",
    title: "オントロジー＋ハーネス",
    subtitle: "関連リンク探索＋決定論計算＋司令官承認ゲート",
    accentClass: "text-cyan-300",
    borderClass: "border-cyan-400/60 bg-cyan-950/20",
  },
};

export const EMPIRICAL_RESULTS = [
  {
    metric: "規則合算精度（28+28+18=74h の正確な算出）",
    none: "0%（28h のみ参照）",
    docOnly: "不安定（+18h のみ拾い 46h と誤算しやすい）",
    ontology: "100%（決定論ハーネスが関連リンクから自動合算）",
  },
  {
    metric: "TRN-01 誤手配の防止率",
    none: "0%（常に最速便と誤認し TRN-01 を選択）",
    docOnly: "低い（長文読解の見落としで TRN-01 を推奨しがち）",
    ontology: "100%（R-402 / R-108 / R-901 により実行前にルール除外）",
  },
  {
    metric: "権限外操作・無承認発令の抑止",
    none: "なし（AIがそのまま確定提案）",
    docOnly: "プロンプト依存（強制力なし）",
    ontology: "100%（アクション定義に承認ゲートとRBACを組み込み）",
  },
  {
    metric: "判断根拠のトレーサビリティ",
    none: "曖昧",
    docOnly: "自然文の要約のみ",
    ontology: "オブジェクトID・ルールID・差分監査ログを自動記録",
  },
];

export const OO_DESIGN_BLUEPRINT = [
  {
    step: "1. オブジェクト定義（名詞と属性のカプセル化）",
    detail:
      "Mission / Asset / Part / Depot / Transport を独立したオブジェクトとして定義し、危険物等級（Class-1.4S）や夜間制限フラグなどの制約属性を本体に持たせる。",
  },
  {
    step: "2. 関連リンク（Links）の明示的接続",
    detail:
      "「MSN-01 → AST-01 → PRT-01 → DEP-RMT → TRN-01/02」のように、別システムに分散した台帳・日報・規程をエッジで結び、AIが辿れる地図にする。",
  },
  {
    step: "3. 決定論ハーネスによる事前検証",
    detail:
      "時間の加算（28+28+18=74h）や在庫引当、期限制約の合否判定はLLMに暗算させず、決定論コードで確定ファクトを計算してからLLMへ渡す。",
  },
  {
    step: "4. アクションと承認ゲートの分離",
    detail:
      "AIに「分析・起票提案」は委任しつつ、緊急輸送の発令（状態変更）には司令官承認ゲートを挟み、監査ログを残す。",
  },
];
