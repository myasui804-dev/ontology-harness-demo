import { NextRequest, NextResponse } from "next/server";

interface AnalyzeRequestBody {
  rawPrompt: string;
  harnessPrompt: string;
}

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const endpoint =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

  const response = await fetch(`${endpoint}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini API returned an empty response.");
  }

  return text;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AnalyzeRequestBody;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          error:
            "環境変数 GEMINI_API_KEY が未設定のため、モックAI出力へフォールバックしました。",
        },
        { status: 200 }
      );
    }

    if (!body?.rawPrompt || !body?.harnessPrompt) {
      return NextResponse.json(
        { ok: false, configured: true, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const [rawResponse, harnessResponse] = await Promise.all([
      callGemini(body.rawPrompt, apiKey),
      callGemini(body.harnessPrompt, apiKey),
    ]);

    return NextResponse.json({
      ok: true,
      configured: true,
      rawResponse,
      harnessResponse,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown Gemini API error";
    return NextResponse.json(
      {
        ok: false,
        configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        error: `Gemini API 呼び出しに失敗したため、モックAI出力へフォールバックしました（${message}）。`,
      },
      { status: 200 }
    );
  }
}
