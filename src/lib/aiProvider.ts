export const DEFAULT_AI_MODEL_ID = "gemini-3.5-flash-lite";

export interface AiRuntimeConfig {
  provider: "gemini";
  modelId: string;
  apiKey: string | null;
  configured: boolean;
  missingReason: string | null;
}

export function getAiRuntimeConfig(): AiRuntimeConfig {
  const modelId =
    process.env.AI_MODEL_ID?.trim() ||
    process.env.GEMINI_MODEL_ID?.trim() ||
    DEFAULT_AI_MODEL_ID;
  const apiKey = process.env.GEMINI_API_KEY?.trim() || null;
  const configured = Boolean(apiKey);

  return {
    provider: "gemini",
    modelId,
    apiKey,
    configured,
    missingReason: configured
      ? null
      : "サーバー側環境変数 GEMINI_API_KEY が設定されていません（ローカルモックへ切り替えてお試しください）。",
  };
}

export async function generateAiText(params: {
  config: AiRuntimeConfig;
  systemInstruction?: string;
  prompt: string;
  maxCompletionTokens?: number;
}): Promise<{ text: string; usedModel: string }> {
  const { config, systemInstruction, prompt, maxCompletionTokens = 2048 } = params;

  if (!config.configured || !config.apiKey) {
    throw new Error(config.missingReason ?? "外部AIのAPIキーが設定されていません。");
  }

  const candidateModels = Array.from(
    new Set([
      config.modelId,
      "gemini-3.5-flash-lite",
      "gemma-4-31b-it",
      "gemini-3.8-flash",
      "gemini-flash-latest",
    ])
  );

  let lastStatus = 0;
  let lastErr = "";

  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: maxCompletionTokens,
      },
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      lastStatus = res.status;
      lastErr = await res.text().catch(() => "");
      continue;
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string; thought?: boolean }>;
        };
      }>;
    };

    const text =
      data.candidates?.[0]?.content?.parts
        ?.filter((p) => !p.thought)
        .map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";

    if (text) {
      return { text, usedModel: model };
    }
  }

  throw new Error(
    `Gemini API 呼び出しに失敗しました (HTTP ${lastStatus}): ${lastErr.slice(0, 200)}`
  );
}
