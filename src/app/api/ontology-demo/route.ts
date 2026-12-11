import { NextRequest, NextResponse } from "next/server";
import {
  buildConditionPrompt,
  type ConditionId,
} from "@/data/ontologyScenario";
import { generateAiText, getAiRuntimeConfig } from "@/lib/aiProvider";

interface RequestPayload {
  action?: "ping" | "run_condition" | "run_all";
  condition?: ConditionId;
  deadlineHours?: number;
  replenishmentHours?: number;
  rmtStock?: number;
  requiredQty?: number;
}

function isValidCondition(value: unknown): value is ConditionId {
  return value === "none" || value === "doc_only" || value === "ontology";
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export async function GET() {
  const config = getAiRuntimeConfig();
  return NextResponse.json({
    ok: true,
    provider: config.provider,
    model: config.modelId,
    configured: config.configured,
  });
}

export async function POST(request: NextRequest) {
  const config = getAiRuntimeConfig();
  if (!config.configured) {
    return NextResponse.json(
      {
        ok: false,
        provider: config.provider,
        model: config.modelId,
        error:
          config.missingReason ??
          "外部AIの環境変数が設定されていません（ローカルモックへ切り替えてお試しください）。",
      },
      { status: 500 }
    );
  }

  let body: RequestPayload = {};
  try {
    body = (await request.json()) as RequestPayload;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        provider: config.provider,
        model: config.modelId,
        error: "リクエストJSONの解析に失敗しました。",
      },
      { status: 400 }
    );
  }

  const action = body.action ?? "run_condition";
  const deadlineHours = clampNumber(body.deadlineHours, 24, 120, 72);
  const replenishmentHours = clampNumber(body.replenishmentHours, 24, 144, 96);
  const rmtStock = clampNumber(body.rmtStock, 0, 5, 1);
  const requiredQty = clampNumber(body.requiredQty, 1, 5, 2);

  if (action === "ping") {
    const start = Date.now();
    try {
      const result = await generateAiText({
        config,
        prompt: "接続テストです。「OK」とだけ短く返答してください。",
        maxCompletionTokens: 32,
      });
      return NextResponse.json({
        ok: true,
        provider: config.provider,
        model: result.usedModel,
        latencyMs: Date.now() - start,
        reply: result.text || "OK",
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          provider: config.provider,
          model: config.modelId,
          error:
            err instanceof Error ? err.message : "外部AIへの接続テストに失敗しました。",
        },
        { status: 502 }
      );
    }
  }

  const systemInstruction =
    "あなたは防衛・兵站オペレーションの意思決定を支援するAIアシスタントです。与えられた情報のみを根拠として、日本語で簡潔・明確に回答してください。Markdownの見出し記号(#)や太字記号(**)は使わず、見出しは【】で括って出力してください。";

  const simParams = {
    deadlineHours,
    replenishmentHours,
    rmtStock,
    requiredQty,
  };

  if (action === "run_condition") {
    const condition = body.condition;
    if (!isValidCondition(condition)) {
      return NextResponse.json(
        { ok: false, error: "Invalid condition specified." },
        { status: 400 }
      );
    }

    const start = Date.now();
    try {
      const prompt = buildConditionPrompt(condition, simParams);
      const result = await generateAiText({
        config,
        systemInstruction,
        prompt,
        maxCompletionTokens: 1600,
      });
      return NextResponse.json({
        ok: true,
        provider: config.provider,
        model: result.usedModel,
        condition,
        reportText: result.text,
        latencyMs: Date.now() - start,
        systemInstruction,
        sentPrompt: prompt,
      });
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          provider: config.provider,
          model: config.modelId,
          condition,
          error: err instanceof Error ? err.message : "AI実行に失敗しました。",
        },
        { status: 502 }
      );
    }
  }

  // run_all
  const conditions: ConditionId[] = ["none", "doc_only", "ontology"];
  try {
    const results = await Promise.all(
      conditions.map(async (condition) => {
        const start = Date.now();
        const prompt = buildConditionPrompt(condition, simParams);
        const result = await generateAiText({
          config,
          systemInstruction,
          prompt,
          maxCompletionTokens: 1600,
        });
        return {
          condition,
          reportText: result.text,
          latencyMs: Date.now() - start,
          model: result.usedModel,
          systemInstruction,
          sentPrompt: prompt,
        };
      })
    );
    return NextResponse.json({
      ok: true,
      provider: config.provider,
      model: results[0]?.model ?? config.modelId,
      results,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        provider: config.provider,
        model: config.modelId,
        error: err instanceof Error ? err.message : "一括AI実行に失敗しました。",
      },
      { status: 502 }
    );
  }
}
