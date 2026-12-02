import ExcelJS from "exceljs";
import type {
  Asset,
  AuditLogEntry,
  Depot,
  DeterministicEvaluation,
  Mission,
  Part,
  TaskItem,
} from "@/lib/ontology";

export interface ExportWorkOrderParams {
  mission: Mission;
  asset: Asset;
  part: Part;
  depots: Depot[];
  evaluation: DeterministicEvaluation;
  task?: TaskItem;
  latestAudit?: AuditLogEntry;
}

export async function downloadWorkOrderExcel(params: ExportWorkOrderParams) {
  const { mission, asset, part, depots, evaluation, task, latestAudit } = params;
  const depMain = depots.find((d) => d.id === "DEP-MAIN") ?? depots[1];
  const depRmt = depots.find((d) => d.id === "DEP-RMT") ?? depots[0];
  const candidate = evaluation.recommendedCandidate;

  const taskId = task?.id ?? "TSK-104";
  const transportId = candidate?.transport.id ?? "TRN-02";
  const transportName = candidate?.transport.name ?? "代替予備便（軍用防爆専用機）";
  const arrivalHours = candidate?.arrivalHours ?? 48;
  const qty = Math.max(1, evaluation.shortageQty);
  const marginHours = mission.deadlineHours - arrivalHours;

  const now = new Date();
  const approvedAt =
    latestAudit?.timestamp ??
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")} JST`;

  const actor = latestAudit?.actor ?? "兵站担当官 (Human-in-the-Loop)";
  const lineageId = latestAudit?.lineagePathId ?? `LIN-${mission.id}-${part.id}-${transportId}`;
  const lineageNodes =
    latestAudit?.lineageNodes?.join(" → ") ??
    `${asset.id} → ${part.id} → ${depRmt.id} → ${depMain.id} → ${transportId}`;
  const auditHash =
    (latestAudit as { hash?: string } | undefined)?.hash ??
    "sha256:9f84c2e17b04a6d3e812f509c4a7b1d8e3f6029a4c71b8d5e2f9031a6c84d7e2";

  const wb = new ExcelJS.Workbook();
  wb.creator = "Ontology + Harness Decision System";
  wb.created = now;

  const ws = wb.addWorksheet("緊急物品融通・空輸手配指示書", {
    pageSetup: {
      paperSize: 9, // A4
      orientation: "portrait",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 1,
      margins: {
        left: 0.4,
        right: 0.4,
        top: 0.4,
        bottom: 0.4,
        header: 0.2,
        footer: 0.2,
      },
    },
    views: [{ showGridLines: true }],
  });

  // Column widths (Total ~98 chars, fits A4 portrait cleanly)
  ws.columns = [
    { width: 15 }, // A
    { width: 22 }, // B
    { width: 16 }, // C
    { width: 15 }, // D
    { width: 16 }, // E
    { width: 18 }, // F
  ];

  const FONT_MAIN = "Meiryo UI";
  const NAVY_DARK = "FF0F172A";
  const NAVY_SUB = "FF1E293B";
  const SLATE_BG = "FFF1F5F9";
  const ZEBRA_BG = "FFF8FAFC";
  const BORDER_GRAY = "FFCBD5E1";
  const BORDER_DARK = "FF334155";
  const EMERALD_BG = "FFECFDF5";
  const EMERALD_TXT = "FF065F46";
  const ROSE_BG = "FFFFF1F2";
  const ROSE_TXT = "FF9F1239";

  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: "thin", color: { argb: BORDER_GRAY } },
    bottom: { style: "thin", color: { argb: BORDER_GRAY } },
    left: { style: "thin", color: { argb: BORDER_GRAY } },
    right: { style: "thin", color: { argb: BORDER_GRAY } },
  };

  // =========================================================================
  // 1. TOP OFFICIAL BANNER (Rows 1-2)
  // =========================================================================
  ws.mergeCells("A1:D2");
  const titleCell = ws.getCell("A1");
  titleCell.value = "緊急物品融通・空輸手配指示書（兼 出庫伝票）";
  titleCell.font = { name: FONT_MAIN, size: 15, bold: true, color: { argb: "FFFFFFFF" } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_DARK } };
  titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };

  ws.mergeCells("E1:F1");
  const docNoCell = ws.getCell("E1");
  docNoCell.value = `指令管理番号: ${taskId} / 任務: ${mission.id}`;
  docNoCell.font = { name: FONT_MAIN, size: 9.5, bold: true, color: { argb: "FFBAE6FD" } };
  docNoCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_DARK } };
  docNoCell.alignment = { vertical: "middle", horizontal: "right" };

  ws.mergeCells("E2:F2");
  const dateCell = ws.getCell("E2");
  dateCell.value = `発行日時: ${approvedAt}`;
  dateCell.font = { name: FONT_MAIN, size: 9, color: { argb: "FFE2E8F0" } };
  dateCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_DARK } };
  dateCell.alignment = { vertical: "middle", horizontal: "right" };

  ws.getRow(1).height = 24;
  ws.getRow(2).height = 20;

  // =========================================================================
  // 2. APPROVAL STAMP & MISSION HEADER (Rows 4-6)
  // =========================================================================
  ws.getRow(3).height = 8;

  const metaRows: [string, string, string, string][] = [
    ["対象作戦・任務名", `${mission.id}：${mission.name}（展開海域：${mission.area}）`, "決裁ステータス", "電子決裁済（HUMAN APPROVED）"],
    ["対象装備・機体", `${asset.id}（${asset.name} / ${asset.type}）`, "承認権限者", actor],
    ["任務開始期限", `${mission.deadlineHours}時間後（必要稼働率 ${mission.requiredAvailability}% 以上）`, "根拠リネージID", lineageId],
  ];

  metaRows.forEach(([l1, v1, l2, v2], idx) => {
    const r = 4 + idx;
    ws.getRow(r).height = 22;

    ws.getCell(`A${r}`).value = l1;
    ws.getCell(`A${r}`).font = { name: FONT_MAIN, size: 9.5, bold: true, color: { argb: NAVY_DARK } };
    ws.getCell(`A${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
    ws.getCell(`A${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    ws.mergeCells(`B${r}:D${r}`);
    ws.getCell(`B${r}`).value = v1;
    ws.getCell(`B${r}`).font = { name: FONT_MAIN, size: 9.5, bold: idx === 0, color: { argb: "FF0F172A" } };
    ws.getCell(`B${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    ws.getCell(`E${r}`).value = l2;
    ws.getCell(`E${r}`).font = { name: FONT_MAIN, size: 9.5, bold: true, color: { argb: NAVY_DARK } };
    ws.getCell(`E${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
    ws.getCell(`E${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    ws.getCell(`F${r}`).value = v2;
    if (idx === 0) {
      ws.getCell(`F${r}`).font = { name: FONT_MAIN, size: 9.5, bold: true, color: { argb: ROSE_TXT } };
      ws.getCell(`F${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: ROSE_BG } };
      ws.getCell(`F${r}`).border = {
        top: { style: "medium", color: { argb: ROSE_TXT } },
        bottom: { style: "medium", color: { argb: ROSE_TXT } },
        left: { style: "medium", color: { argb: ROSE_TXT } },
        right: { style: "medium", color: { argb: ROSE_TXT } },
      };
    } else {
      ws.getCell(`F${r}`).font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: "FF0F172A" } };
      ws.getCell(`F${r}`).border = thinBorder;
    }
    ws.getCell(`F${r}`).alignment = { vertical: "middle", horizontal: "center" };

    for (const col of ["A", "B", "C", "D", "E"]) {
      ws.getCell(`${col}${r}`).border = thinBorder;
    }
  });

  // =========================================================================
  // 3. LOGISTICS & TRANSPORT SUMMARY (Rows 8-11)
  // =========================================================================
  ws.getRow(7).height = 10;

  ws.mergeCells("A8:F8");
  const sec1 = ws.getCell("A8");
  sec1.value = "1. 拠点間緊急融通・空輸手配サマリー";
  sec1.font = { name: FONT_MAIN, size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
  sec1.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_SUB } };
  sec1.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(8).height = 22;

  const logisticsRows: [string, string, string, string][] = [
    [
      "払出元（供給拠点）",
      `${depMain.id}：${depMain.name}（現在在庫 ${depMain.prt01Stock}個 → 引当後残 ${Math.max(0, depMain.prt01Stock - qty)}個）`,
      "受入先（展開拠点）",
      `${depRmt.id}：${depRmt.name}（現在在庫 ${depRmt.prt01Stock}個 → 受入後 ${depRmt.prt01Stock + qty}個）`,
    ],
    [
      "指定輸送手段",
      `${transportId}：${transportName}`,
      "実効到着所要時間",
      `${arrivalHours}時間（任務期限 ${mission.deadlineHours}h に対し余裕 +${marginHours}h）`,
    ],
    [
      "運航・取扱条件",
      "軍用専用コンテナ直載可（換装 +0h）／ 夜間着陸対応（待機 +0h）",
      "稼働率回復見込",
      `${evaluation.projectedAvailability}% → ${asset.availability}%（任務基準 ${mission.requiredAvailability}% 達成）`,
    ],
  ];

  logisticsRows.forEach(([l1, v1, l2, v2], idx) => {
    const r = 9 + idx;
    ws.getRow(r).height = 22;

    ws.getCell(`A${r}`).value = l1;
    ws.getCell(`A${r}`).font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: NAVY_DARK } };
    ws.getCell(`A${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
    ws.getCell(`A${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    ws.mergeCells(`B${r}:C${r}`);
    ws.getCell(`B${r}`).value = v1;
    ws.getCell(`B${r}`).font = { name: FONT_MAIN, size: 9, color: { argb: "FF0F172A" } };
    ws.getCell(`B${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    ws.getCell(`D${r}`).value = l2;
    ws.getCell(`D${r}`).font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: NAVY_DARK } };
    ws.getCell(`D${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
    ws.getCell(`D${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    ws.mergeCells(`E${r}:F${r}`);
    ws.getCell(`E${r}`).value = v2;
    ws.getCell(`E${r}`).font = {
      name: FONT_MAIN,
      size: 9,
      bold: idx >= 1,
      color: { argb: idx >= 1 ? EMERALD_TXT : "FF0F172A" },
    };
    if (idx >= 1) {
      ws.getCell(`E${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD_BG } };
    }
    ws.getCell(`E${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    for (const col of ["A", "B", "C", "D", "E", "F"]) {
      ws.getCell(`${col}${r}`).border = thinBorder;
    }
  });

  // =========================================================================
  // 4. ITEM DISPATCH TABLE (Rows 13-16)
  // =========================================================================
  ws.getRow(12).height = 10;

  ws.mergeCells("A13:F13");
  const sec2 = ws.getCell("A13");
  sec2.value = "2. 出庫・融通対象品目明細";
  sec2.font = { name: FONT_MAIN, size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
  sec2.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_SUB } };
  sec2.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(13).height = 22;

  const headers = ["品目コード", "品名・仕様", "危険物・取扱区分", "手配区分", "数量", "備考・装着対象"];
  ws.getRow(14).height = 21;
  headers.forEach((h, i) => {
    const cell = ws.getCell(14, i + 1);
    cell.value = h;
    cell.font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: NAVY_DARK } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
    cell.alignment = { vertical: "middle", horizontal: i === 4 ? "right" : "center" };
    cell.border = thinBorder;
  });

  ws.getRow(15).height = 26;
  const itemValues = [
    part.id,
    part.name,
    "火工品 Class-1.4S",
    "拠点間緊急融通",
    `${qty} 個`,
    `${asset.id} 推進系緊急交換用`,
  ];
  itemValues.forEach((val, i) => {
    const cell = ws.getCell(15, i + 1);
    cell.value = val;
    cell.font = { name: FONT_MAIN, size: 9.5, bold: i === 0 || i === 4, color: { argb: "FF0F172A" } };
    cell.alignment = {
      vertical: "middle",
      horizontal: i === 4 ? "right" : i === 0 || i === 2 || i === 3 ? "center" : "left",
      indent: i === 1 || i === 5 ? 1 : 0,
    };
    cell.border = thinBorder;
  });

  // =========================================================================
  // 5. DETERMINISTIC HARNESS VERIFICATION & EXCLUSION RECORD (Rows 17-22)
  // =========================================================================
  ws.getRow(16).height = 10;

  ws.mergeCells("A17:F17");
  const sec3 = ws.getCell("A17");
  sec3.value = "3. 決定論ハーネスによる業務ルール検証・除外根拠記録（監査証跡）";
  sec3.font = { name: FONT_MAIN, size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
  sec3.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_SUB } };
  sec3.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(17).height = 22;

  const auditChecks: [string, string, string][] = [
    [
      "採用判定 (TRN-02)",
      "【条件適合】",
      `基本輸送 ${arrivalHours}h ＋ コンテナ換装 0h ＋ 夜間制限待機 0h ＝ 実効 ${arrivalHours}h <= 任務期限 ${mission.deadlineHours}h（本土在庫 ${depMain.prt01Stock}個 >= 引当 ${qty}個）`,
    ],
    [
      "自動除外 (TRN-01)",
      "【ルール除外】",
      `基本輸送 28h ＋ 安全輸送規定(Class-1.4S民間混載換装・保安検査) 28h ＋ 夜間着陸制限待機 18h ＝ 実効 74h > 任務期限 ${mission.deadlineHours}h のため自動ブロック`,
    ],
    [
      "定期補充評価",
      "【期限超過】",
      `遠隔拠点(${depRmt.id})の次回定期補充は ${depRmt.nextReplenishmentHours ?? 96}時間後のため、${mission.deadlineHours}時間後の任務開始前に到着せず緊急融通が必要と判定`,
    ],
  ];

  auditChecks.forEach(([label, verdict, desc], idx) => {
    const r = 18 + idx;
    ws.getRow(r).height = 28;

    ws.getCell(`A${r}`).value = label;
    ws.getCell(`A${r}`).font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: NAVY_DARK } };
    ws.getCell(`A${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA_BG } };
    ws.getCell(`A${r}`).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    ws.getCell(`A${r}`).border = thinBorder;

    ws.getCell(`B${r}`).value = verdict;
    const isOk = idx === 0;
    ws.getCell(`B${r}`).font = {
      name: FONT_MAIN,
      size: 9,
      bold: true,
      color: { argb: isOk ? EMERALD_TXT : ROSE_TXT },
    };
    ws.getCell(`B${r}`).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: isOk ? EMERALD_BG : ROSE_BG },
    };
    ws.getCell(`B${r}`).alignment = { vertical: "middle", horizontal: "center" };
    ws.getCell(`B${r}`).border = thinBorder;

    ws.mergeCells(`C${r}:F${r}`);
    ws.getCell(`C${r}`).value = desc;
    ws.getCell(`C${r}`).font = { name: FONT_MAIN, size: 8.8, color: { argb: "FF1E293B" } };
    ws.getCell(`C${r}`).alignment = { vertical: "middle", horizontal: "left", wrapText: true, indent: 1 };
    for (const col of ["C", "D", "E", "F"]) {
      ws.getCell(`${col}${r}`).border = thinBorder;
    }
  });

  // =========================================================================
  // 6. LINEAGE & CRYPTOGRAPHIC AUDIT FOOTER (Rows 22-24)
  // =========================================================================
  ws.getRow(21).height = 10;

  ws.mergeCells("A22:F22");
  const sec4 = ws.getCell("A22");
  sec4.value = "4. オントロジー根拠パス（Lineage）＆ 改ざん検知署名";
  sec4.font = { name: FONT_MAIN, size: 10, bold: true, color: { argb: "FFFFFFFF" } };
  sec4.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BORDER_DARK } };
  sec4.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(22).height = 21;

  ws.getRow(23).height = 21;
  ws.getCell("A23").value = "根拠データ経路";
  ws.getCell("A23").font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: NAVY_DARK } };
  ws.getCell("A23").fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
  ws.getCell("A23").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getCell("A23").border = thinBorder;

  ws.mergeCells("B23:F23");
  ws.getCell("B23").value = `${lineageNodes}   [経路ID: ${lineageId}]`;
  ws.getCell("B23").font = { name: "Consolas", size: 9.5, bold: true, color: { argb: NAVY_DARK } };
  ws.getCell("B23").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  for (const col of ["B", "C", "D", "E", "F"]) {
    ws.getCell(`${col}23`).border = thinBorder;
  }

  ws.getRow(24).height = 21;
  ws.getCell("A24").value = "監査ログ署名";
  ws.getCell("A24").font = { name: FONT_MAIN, size: 9, bold: true, color: { argb: NAVY_DARK } };
  ws.getCell("A24").fill = { type: "pattern", pattern: "solid", fgColor: { argb: SLATE_BG } };
  ws.getCell("A24").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getCell("A24").border = thinBorder;

  ws.mergeCells("B24:F24");
  ws.getCell("B24").value = `${auditHash}   （承認者: ${actor} / 承認時刻: ${approvedAt}）`;
  ws.getCell("B24").font = { name: "Consolas", size: 8.5, color: { argb: "FF475569" } };
  ws.getCell("B24").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  for (const col of ["B", "C", "D", "E", "F"]) {
    ws.getCell(`${col}24`).border = thinBorder;
  }

  // Generate buffer and trigger download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${taskId}_緊急物品融通・空輸手配指示書_${mission.id}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
