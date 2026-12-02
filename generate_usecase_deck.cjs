const PptxGenJS = require("pptxgenjs");

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_16x9"; // 13.333 x 7.5 inches
pptx.author = "Ontology + Harness Architecture Team";
pptx.title = "オントロジー＋決定論ハーネス 業務応用展開案（防衛バックオフィス編・民間製造業編）";

// Color Palette (Executive Navy & Slate with High Contrast)
const C = {
  NAVY_DARK: "0F172A",
  NAVY_MID: "1E293B",
  BLUE_ACCENT: "0284C7",
  CYAN_LIGHT: "E0F2FE",
  TEAL_ACCENT: "0D9488",
  TEAL_LIGHT: "CCFBF1",
  AMBER_ACCENT: "D97706",
  AMBER_LIGHT: "FEF3C7",
  ROSE_ACCENT: "BE123C",
  ROSE_LIGHT: "FFE4E6",
  BG_LIGHT: "F8FAFC",
  WHITE: "FFFFFF",
  TEXT_DARK: "0F172A",
  TEXT_MUTED: "475569",
  BORDER_GRAY: "CBD5E1",
};

const FONT = "Meiryo UI";

function addHeader(slide, badgeText, badgeColor, titleText, pageNum) {
  // Top thin accent bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: badgeColor },
  });
  // Badge
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.6, y: 0.28, w: 2.3, h: 0.32, rectRadius: 0.05,
    fill: { color: badgeColor },
  });
  slide.addText(badgeText, {
    x: 0.6, y: 0.28, w: 2.3, h: 0.32,
    fontFace: FONT, fontSize: 10.5, bold: true, color: C.WHITE, align: "center", valign: "middle",
  });
  // Slide Title
  slide.addText(titleText, {
    x: 0.6, y: 0.68, w: 11.8, h: 0.5,
    fontFace: FONT, fontSize: 22, bold: true, color: C.TEXT_DARK, valign: "middle",
  });
  // Divider line
  slide.addShape(pptx.ShapeType.line, {
    x: 0.6, y: 1.24, w: 12.133, h: 0, line: { color: C.BORDER_GRAY, width: 1 },
  });
  // Footer
  slide.addText(`Ontology + Deterministic Harness | 業務応用展開案`, {
    x: 0.6, y: 7.12, w: 8.0, h: 0.25,
    fontFace: FONT, fontSize: 9, color: C.TEXT_MUTED,
  });
  slide.addText(`${pageNum}`, {
    x: 11.8, y: 7.12, w: 0.933, h: 0.25,
    fontFace: FONT, fontSize: 9, bold: true, color: C.TEXT_MUTED, align: "right",
  });
}

function addUseCaseDetailSlide(opts) {
  const slide = pptx.addSlide();
  slide.background = { color: C.BG_LIGHT };
  addHeader(slide, opts.badge, opts.badgeColor, opts.title, opts.pageNum);

  // Mission Summary Banner
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.6, y: 1.38, w: 12.133, h: 0.56,
    fill: { color: C.WHITE }, line: { color: C.BORDER_GRAY, width: 1 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.6, y: 1.38, w: 0.1, h: 0.56, fill: { color: opts.badgeColor },
  });
  slide.addText(`【対象任務】 ${opts.missionSummary}`, {
    x: 0.85, y: 1.38, w: 11.7, h: 0.56,
    fontFace: FONT, fontSize: 12.5, bold: true, color: C.TEXT_DARK, valign: "middle",
  });

  // 3-Column Comparison Cards
  const colW = 3.85;
  const gap = 0.29;
  const topY = 2.12;
  const cardH = 4.75;

  const cards = [
    {
      x: 0.6,
      headerBg: C.NAVY_MID,
      bodyBg: C.WHITE,
      borderColor: C.BORDER_GRAY,
      step: "STEP 1 · 縦割りデータの統合",
      heading: "オントロジー接続対象DB",
      items: opts.siloData,
      accentText: C.NAVY_DARK,
    },
    {
      x: 0.6 + colW + gap,
      headerBg: C.ROSE_ACCENT,
      bodyBg: C.WHITE,
      borderColor: "FECDD3",
      step: "STEP 2 · 従来AIの限界",
      heading: "素のLLM（RAGのみ）の罠",
      items: opts.llmTrap,
      accentText: C.ROSE_ACCENT,
    },
    {
      x: 0.6 + (colW + gap) * 2,
      headerBg: C.TEAL_ACCENT,
      bodyBg: C.WHITE,
      borderColor: "99F6E4",
      step: "STEP 3 · 決定論ハーネス＋承認",
      heading: "統制された推論と業務Action",
      items: opts.harnessValue,
      accentText: C.TEAL_ACCENT,
    },
  ];

  cards.forEach((c) => {
    // Card background
    slide.addShape(pptx.ShapeType.rect, {
      x: c.x, y: topY, w: colW, h: cardH,
      fill: { color: c.bodyBg }, line: { color: c.borderColor, width: 1.2 },
    });
    // Header block
    slide.addShape(pptx.ShapeType.rect, {
      x: c.x, y: topY, w: colW, h: 0.72, fill: { color: c.headerBg },
    });
    slide.addText(c.step, {
      x: c.x + 0.18, y: topY + 0.08, w: colW - 0.36, h: 0.24,
      fontFace: FONT, fontSize: 9.5, bold: true, color: "E2E8F0",
    });
    slide.addText(c.heading, {
      x: c.x + 0.18, y: topY + 0.32, w: colW - 0.36, h: 0.34,
      fontFace: FONT, fontSize: 13.5, bold: true, color: C.WHITE,
    });

    // Body bullets
    const bulletRuns = c.items.map((item) => ({
      text: item,
      options: { bullet: true, breakLine: true, fontFace: FONT, fontSize: 11.5, color: C.TEXT_DARK, paraSpaceAfter: 10 },
    }));
    slide.addText(bulletRuns, {
      x: c.x + 0.18, y: topY + 0.88, w: colW - 0.36, h: cardH - 1.05,
      valign: "top", lineSpacingMultiple: 1.25,
    });
  });
}

// =========================================================================
// SLIDE 1: COVER SLIDE
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.NAVY_DARK };

  s.addShape(pptx.ShapeType.rect, {
    x: 0.8, y: 1.4, w: 1.2, h: 0.08, fill: { color: C.BLUE_ACCENT },
  });
  s.addText("ONTOLOGY + DETERMINISTIC HARNESS", {
    x: 0.8, y: 1.62, w: 11.5, h: 0.35,
    fontFace: FONT, fontSize: 13, bold: true, color: "38BDF8",
  });
  s.addText("オントロジー × 決定論ハーネス\n業務応用展開案（二編構成）", {
    x: 0.8, y: 2.1, w: 11.5, h: 1.6,
    fontFace: FONT, fontSize: 34, bold: true, color: C.WHITE, lineSpacingMultiple: 1.2,
  });
  s.addText("前線兵站デモのアーキテクチャを横展開する\n【第1編】防衛省・自衛隊 バックオフィス業務編\n【第2編】民間製造業（サプライチェーン・品質・設計）編", {
    x: 0.8, y: 3.95, w: 11.0, h: 1.4,
    fontFace: FONT, fontSize: 15, color: "CBD5E1", lineSpacingMultiple: 1.4,
  });

  // Two Part Badges at bottom
  s.addShape(pptx.ShapeType.rect, {
    x: 0.8, y: 5.75, w: 5.5, h: 0.85,
    fill: { color: C.NAVY_MID }, line: { color: C.BLUE_ACCENT, width: 1.5 },
  });
  s.addText("第1編：防衛バックオフィス業務（4領域）\n調達審査 / 予算流用 / 要員適格性 / 法令・国会答弁", {
    x: 1.0, y: 5.75, w: 5.1, h: 0.85,
    fontFace: FONT, fontSize: 12, bold: true, color: C.WHITE, valign: "middle",
  });

  s.addShape(pptx.ShapeType.rect, {
    x: 6.6, y: 5.75, w: 5.5, h: 0.85,
    fill: { color: C.NAVY_MID }, line: { color: C.TEAL_ACCENT, width: 1.5 },
  });
  s.addText("第2編：民間製造業（4領域）\nライン停止回避 / 設変影響試算 / 品質ロット追跡 / 輸出管理", {
    x: 6.8, y: 5.75, w: 5.1, h: 0.85,
    fontFace: FONT, fontSize: 12, bold: true, color: C.WHITE, valign: "middle",
  });
}

// =========================================================================
// SLIDE 2: COMMON ARCHITECTURE BRIDGE
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.BG_LIGHT };
  addHeader(s, "基本アーキテクチャ", C.NAVY_MID, "なぜ前線兵站の仕組みが「バックオフィス・製造業」にそのまま効くのか", "02");

  const rows = [
    [
      { text: "レイヤー", options: { bold: true, fill: C.NAVY_DARK, color: C.WHITE } },
      { text: "今回のデモ（前線兵站）", options: { bold: true, fill: C.NAVY_DARK, color: C.WHITE } },
      { text: "第1編：防衛バックオフィス", options: { bold: true, fill: C.BLUE_ACCENT, color: C.WHITE } },
      { text: "第2編：民間製造業", options: { bold: true, fill: C.TEAL_ACCENT, color: C.WHITE } },
    ],
    [
      { text: "① 縦割りデータ\n（オントロジー統合）", options: { bold: true, fill: C.CYAN_LIGHT } },
      "装備台帳CSV・整備日報・別部門の安全輸送規定DB",
      "契約実績・会計法/予決令・人事資格DB・過去国会答弁",
      "ERP在庫・設計BOM・MES設備ログ・顧客4M契約・外為法閾値",
    ],
    [
      { text: "② 決定論ハーネス\n（違反・誤算の自動遮断）", options: { bold: true, fill: C.CYAN_LIGHT } },
      "28h＋換装28h＋夜間18h＝74h > 72h を自動除外",
      "流用禁止科目・外為法懸念企業・資格期限切れを自動ブロック",
      "4M無断変更違反・保守在庫欠品・RoHS/輸出規制超過を自動遮断",
    ],
    [
      { text: "③ 人間承認ゲート\n（Human-in-the-Loop）", options: { bold: true, fill: C.CYAN_LIGHT } },
      "兵站担当官がリネージ確認後に決裁ボタンを押下",
      "調達官・経理官・人事担当官・課長級が根拠条文を確認し決裁",
      "生産管理責任者・品証部長・貿易管理責任者が根拠を確認し承認",
    ],
    [
      { text: "④ 業務Action出力\n（公式帳票・監査ログ）", options: { bold: true, fill: C.CYAN_LIGHT } },
      "緊急物品融通・空輸手配指示書（Excel）＋SHA-256署名",
      "随意契約理由書・予算流用協議書・辞令案・答弁回答案＋監査ログ",
      "工場間在庫振替指示書・出荷停止命令書・該非判定書＋監査ログ",
    ],
  ];

  s.addTable(rows, {
    x: 0.6, y: 1.5, w: 12.133, h: 5.2,
    colW: [2.4, 3.1, 3.316, 3.316],
    fontFace: FONT, fontSize: 11.5, color: C.TEXT_DARK,
    border: { pt: 1, color: C.BORDER_GRAY },
    valign: "middle",
    margin: [0.08, 0.12, 0.08, 0.12],
  });
}

// =========================================================================
// SLIDE 3: PART 1 DIVIDER (DEFENSE BACK-OFFICE)
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.NAVY_DARK };
  s.addShape(pptx.ShapeType.rect, {
    x: 0.8, y: 2.3, w: 1.6, h: 0.08, fill: { color: C.BLUE_ACCENT },
  });
  s.addText("PART 01 · DEFENSE BACK-OFFICE", {
    x: 0.8, y: 2.55, w: 10, h: 0.4,
    fontFace: FONT, fontSize: 14, bold: true, color: "38BDF8",
  });
  s.addText("第1編：防衛省・自衛隊 バックオフィス業務編", {
    x: 0.8, y: 3.05, w: 11.5, h: 0.8,
    fontFace: FONT, fontSize: 30, bold: true, color: C.WHITE,
  });
  s.addText("本省（市ヶ谷）・装備庁・地方協力本部における「法令・会計・資格・政府見解」の厳格統制", {
    x: 0.8, y: 3.95, w: 11.5, h: 0.5,
    fontFace: FONT, fontSize: 15, color: "CBD5E1",
  });
}

// =========================================================================
// SLIDE 4-7: DEFENSE BACK-OFFICE 4 USE CASES
// =========================================================================
addUseCaseDetailSlide({
  badge: "第1編 · 事例 1-1",
  badgeColor: C.BLUE_ACCENT,
  title: "調達・契約・仕様書審査（装備庁・調達部門）",
  pageNum: "04",
  missionSummary: "複数部品・維持整備が絡む緊急調達における見積査定、および随意契約（特命随契）の適法性審査",
  siloData: [
    "過去の契約実績DB（単価・納期・履行実績）",
    "会計法・予決令・防衛省調達実施規則（随契の例外条項）",
    "サプライチェーン台帳・外為法/輸出管理懸念リスト",
  ],
  llmTrap: [
    "過去見積と仕様書の文章だけを見て「A社が最安かつ実績ありのため随意契約を推奨」と誤答する",
    "2次下請け（Tier-2）の懸念国企業関与や、一般競争入札の金額基準超過を見落とす",
  ],
  harnessValue: [
    "会計法の随契要件とTier-2サプライヤー規制を決定論ルールで自動照合し違反案をブロック",
    "適法な調達区分・根拠条文付きの「調達審査調書・起案書（Excel）」を自動出力",
  ],
});

addUseCaseDetailSlide({
  badge: "第1編 · 事例 1-2",
  badgeColor: C.BLUE_ACCENT,
  title: "予算執行・流用・概算要求の整合性チェック（経理・財務部門）",
  pageNum: "05",
  missionSummary: "年度末の緊急修繕や訓練計画変更に伴う「予算流用（目間流用）・繰越」の可否判定と財務省協議資料作成",
  siloData: [
    "予算執行システム（項目・目ごとの残高、国庫債務負担の年割額）",
    "財政法・予算決算及び会計令（流用禁止科目・財務大臣承認リスト）",
    "事業計画書・訓練日程表（年度内完了の可否）",
  ],
  llmTrap: [
    "全体予算の残高だけを見て「〇〇費の余剰分から修繕費へ充当可能」と楽観的な回答を出す",
    "財政法上の流用禁止目や、3月31日超えに伴う繰越明許費の事前承認要件を取り落とす",
  ],
  harnessValue: [
    "科目間の流用禁止ルールと納期（年度跨ぎ）を数値・コードで厳密判定し違法執行を未然防止",
    "根拠法令と残高推移を明記した「予算流用・繰越協議書（Excel）」を即座に生成",
  ],
});

addUseCaseDetailSlide({
  badge: "第1編 · 事例 1-3",
  badgeColor: C.BLUE_ACCENT,
  title: "要員配置・資格・派遣適格性の判定（人事・教育・運用支援部門）",
  pageNum: "06",
  missionSummary: "災害派遣・国際平和協力活動（PKO）・特殊装備部隊への緊急増員における最適要員の選定と辞令起案",
  siloData: [
    "人事記録台帳（階級・職種MOS・経歴・健康診断/体力検定）",
    "資格・特技DB（大型特殊、危険物取扱、特定装備整備資格の有効期限）",
    "勤務・派遣規定（連続派遣のインターバル期間、安全クリアランス）",
  ],
  llmTrap: [
    "経歴書テキストのキーワード検索で「整備経験が豊富なA3曹が最適」と推奨する",
    "資格の更新期限切れ（来月失効）や、前回派遣からのインターバル規定不足を見落とす",
  ],
  harnessValue: [
    "派遣期間中の資格有効期限・クリアランス・インターバル日数を決定論的にフィルタリング",
    "法令・規定を100%満たす候補者一覧と「緊急派遣要員推薦書・辞令案」を出力",
  ],
});

addUseCaseDetailSlide({
  badge: "第1編 · 事例 1-4",
  badgeColor: C.BLUE_ACCENT,
  title: "国会答弁・法令照会・過去通達との矛盾検証（官房・政策・法規部門）",
  pageNum: "07",
  missionSummary: "国会質問主意書への答弁書作成、および新規訓令・通達の改正案に対する既存法令・政府見解との整合検証",
  siloData: [
    "自衛隊法・防衛省設置法・各種訓令・通達データベース",
    "過去の国会答弁・閣議決定データベース（政府統一見解）",
    "現行の運用要領（ROE・武器使用基準・施設管理規則）",
  ],
  llmTrap: [
    "似た過去答弁を引用して流暢な文章を作るが、直近の法改正や別訓令の定義と矛盾する表現を混ぜる",
    "条文改正に伴う関連通達の波及修正箇所（リネージ）を取り落とす",
  ],
  harnessValue: [
    "定義語・条文間の依存グラフを走査し、矛盾箇所と波及修正が必要な関連訓令を100%特定",
    "根拠条文ID・過去答弁番号を紐付けた「答弁書回答案・新旧対照表」を出力",
  ],
});

// =========================================================================
// SLIDE 8: PART 2 DIVIDER (PRIVATE MANUFACTURING)
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.NAVY_DARK };
  s.addShape(pptx.ShapeType.rect, {
    x: 0.8, y: 2.3, w: 1.6, h: 0.08, fill: { color: C.TEAL_ACCENT },
  });
  s.addText("PART 02 · PRIVATE MANUFACTURING", {
    x: 0.8, y: 2.55, w: 10, h: 0.4,
    fontFace: FONT, fontSize: 14, bold: true, color: "2DD4BF",
  });
  s.addText("第2編：民間製造業（サプライチェーン・品質・設計）編", {
    x: 0.8, y: 3.05, w: 11.5, h: 0.8,
    fontFace: FONT, fontSize: 30, bold: true, color: C.WHITE,
  });
  s.addText("工場のラインストップ回避・設計変更・リコール初動・輸出管理における「損失とコンプライアンス事故」の防止", {
    x: 0.8, y: 3.95, w: 11.5, h: 0.5,
    fontFace: FONT, fontSize: 15, color: "CBD5E1",
  });
}

// =========================================================================
// SLIDE 9-12: MANUFACTURING 4 USE CASES
// =========================================================================
addUseCaseDetailSlide({
  badge: "第2編 · 事例 2-1",
  badgeColor: C.TEAL_ACCENT,
  title: "製造ライン停止回避の緊急代替調達・生産計画変更（生産管理）",
  pageNum: "09",
  missionSummary: "重要部品の納入遅延・設備故障時における、出荷期限遵守のための他工場在庫融通・代替部品採用・緊急輸送手配",
  siloData: [
    "生産管理・在庫システム（ERP/WMS：各工場仕掛在庫・出荷LT）",
    "設計・部品表（PLM / E-BOM・M-BOM：代替部品の互換性）",
    "品質保証・顧客契約DB（4M変更事前承認ルール・精密輸送規定）",
  ],
  llmTrap: [
    "在庫表と輸送リードタイムだけを見て「第2工場の代替互換品をチャーター便で送れば間に合う」と推奨",
    "顧客契約上の「4M変更事前承認（14日前申請必須）」を見落とし、無断切替による契約違反・リコールを招く",
  ],
  harnessValue: [
    "顧客契約の4M変更制限・精密防振梱包時間を決定論ルールで合算し、違反ルートを自動除外",
    "正規部品の工場間融通とエアサス便を指定した「緊急在庫振替・手配指示書（Excel）」を出力",
  ],
});

addUseCaseDetailSlide({
  badge: "第2編 · 事例 2-2",
  badgeColor: C.TEAL_ACCENT,
  title: "設計変更（ECN）・部品生産中止（EOL）の連鎖影響試算（設計・生技）",
  pageNum: "10",
  missionSummary: "部品の生産中止や仕様変更に伴う、対象製品型番・金型・仕掛在庫・保守部品引当への影響特定と切替時期決定",
  siloData: [
    "設計BOM（親品目・子部品の階層ツリー）と金型・治具台帳",
    "サプライヤー別 MOQ（最小発注ロット）・リードタイム・在庫残高",
    "保守部品（サービスパーツ）の供給義務期間（生産終了後10年等）",
  ],
  llmTrap: [
    "仕様書検索だけで「製品XとYに影響します。来月から新部品へ切替可能です」と楽観的に回答",
    "共通部品として使われるアフターサービス用保守在庫（10年分）の引当不足を見落とす",
  ],
  harnessValue: [
    "BOMツリーと10年分の保守部品引当枠をグラフ走査し、ラストタイムバイ必要数量を厳密算出",
    "切替スケジュール・金型改修費・最終まとめ買い数量をまとめた「設変影響査定書（Excel）」を出力",
  ],
});

addUseCaseDetailSlide({
  badge: "第2編 · 事例 2-3",
  badgeColor: C.TEAL_ACCENT,
  title: "品質異常・クレーム発生時の出荷停止＆原因工程トレース（品質保証）",
  pageNum: "11",
  missionSummary: "検査・市場での不良検知時における、同一材料ロット・加工機・作業班を通過した疑義ロットの特定と出荷保留指示",
  siloData: [
    "製造実行システム（MES：加工機ID・通過日時・設備センサー異常ログ）",
    "受入検査・材料ロットDB（原材料ミルシート・仕入先ロット番号）",
    "出荷・物流システム（WMS：保管倉庫・コンテナ・出荷先顧客）",
  ],
  llmTrap: [
    "作業日報テキストから「3号機の温度異常が原因の可能性が高い」と曖昧な推測を述べるだけ",
    "別ラインへ分岐した同一材料ロットの仕掛品や、出荷直前コンテナの特定が漏れる",
  ],
  harnessValue: [
    "異常時間帯の加工機通過IDを起点に、原材料ロット〜出荷先までリネージを100%網羅で特定",
    "未出荷ロットの「出荷停止（ホールド）指示書（Excel）」と顧客別影響リストを即時発行",
  ],
});

addUseCaseDetailSlide({
  badge: "第2編 · 事例 2-4",
  badgeColor: C.TEAL_ACCENT,
  title: "輸出管理（該非判定）・化学物質規制（RoHS/REACH）審査（貿易・法務）",
  pageNum: "12",
  missionSummary: "海外工場への設備移管・新規製品輸出における外為法（リスト/キャッチオール規制）および環境規制の適合判定",
  siloData: [
    "製品スペック・構成部品の材質／含有化学物質データ（chemSHERPA等）",
    "経済産業省 輸出貿易管理令別表（精度・耐熱・周波数等の数値閾値）",
    "仕向地（国・顧客）の懸念リスト・エンドユーザー審査台帳",
  ],
  llmTrap: [
    "「汎用産業用装置なので非該当と思われます」と確率的に誤判定し、外為法違反（輸出停止処分）を招く",
    "子部品1点に含まれる規制物質の閾値超過（0.1wt%超）や加工精度基準を見落とす",
  ],
  harnessValue: [
    "全構成部品のスペック値・含有率を決定論ルールで数値判定し、1項目でも超過すれば自動ブロック",
    "判定根拠条文と数値比較表を印字した「該非判定書・許可申請起案書（Excel）」を出力",
  ],
});

// =========================================================================
// SLIDE 13: SUMMARY / NEXT STEP
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.BG_LIGHT };
  addHeader(s, "導入ロードマップ", C.NAVY_MID, "既存システムを改修せずに始める「3ステップ展開アプローチ」", "13");

  const steps = [
    {
      num: "STEP 1",
      title: "業務の「決定論ルール」棚卸し",
      desc: "現場のベテランが頭の中で突き合わせている「絶対に破ってはいけない制約（法令・契約・安全規定・閾値）」を10〜20個のルールとして明文化する。",
      color: C.BLUE_ACCENT,
    },
    {
      num: "STEP 2",
      title: "軽量オントロジーによる疎結合",
      desc: "既存のERP・台帳CSV・規定DBを全面刷新せず、キー項目（品目ID・拠点ID・条文ID）だけをオントロジー層で紐付け、根拠パス（Lineage）を可視化する。",
      color: C.TEAL_ACCENT,
    },
    {
      num: "STEP 3",
      title: "承認ゲート＋Excel/帳票自動出力",
      desc: "ハーネスが検証した適合案のみを人間に提示し、責任者の承認ボタン1つで既存の現場が使い慣れたExcel指示書・起案書・監査ログを自動発行する。",
      color: C.NAVY_DARK,
    },
  ];

  steps.forEach((st, idx) => {
    const y = 1.65 + idx * 1.72;
    s.addShape(pptx.ShapeType.rect, {
      x: 0.6, y: y, w: 12.133, h: 1.48,
      fill: { color: C.WHITE }, line: { color: C.BORDER_GRAY, width: 1 },
    });
    s.addShape(pptx.ShapeType.rect, {
      x: 0.6, y: y, w: 1.8, h: 1.48, fill: { color: st.color },
    });
    s.addText(st.num, {
      x: 0.6, y: y, w: 1.8, h: 1.48,
      fontFace: FONT, fontSize: 16, bold: true, color: C.WHITE, align: "center", valign: "middle",
    });
    s.addText(st.title, {
      x: 2.65, y: y + 0.16, w: 9.8, h: 0.4,
      fontFace: FONT, fontSize: 15, bold: true, color: C.TEXT_DARK,
    });
    s.addText(st.desc, {
      x: 2.65, y: y + 0.62, w: 9.8, h: 0.72,
      fontFace: FONT, fontSize: 12, color: C.TEXT_MUTED, lineSpacingMultiple: 1.3,
    });
  });
}

pptx.writeFile({ fileName: "Ontology_Harness_UseCases_Defense_and_Manufacturing.pptx" })
  .then(() => console.log("SUCCESS: Generated Ontology_Harness_UseCases_Defense_and_Manufacturing.pptx"))
  .catch((err) => console.error(err));
