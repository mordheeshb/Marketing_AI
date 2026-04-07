import { NextRequest, NextResponse } from "next/server";

// ─── NVIDIA NIM — Text Generation ────────────────────────────────────────────
// Base URL is OpenAI-compatible, so we use the native fetch instead of the SDK.
const NVIDIA_TEXT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const NVIDIA_TEXT_MODEL = "meta/llama-3.1-70b-instruct";

async function callNvidiaNIM(
  apiKey: string,
  messages: { role: string; content: string }[],
) {
  const res = await fetch(`${NVIDIA_TEXT_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: NVIDIA_TEXT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(`[NVIDIA-NIM] ${err?.message || res.statusText}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function callGeminiFlash(
  _apiKey: string, // Match signature with callNvidiaNIM
  messages: { role: string; content: string }[],
) {
  const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_API_KEY}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        role: "user",
        parts: [{ text: `${messages.map(m => `[${m.role.toUpperCase()}]: ${m.content}`).join("\n\n")}` }]
      }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(`[Gemini-Flash] ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, productName, audience, platform, tone, taxonomy, storyContext } = body;

    // Get key: cookie overrides env
    const cookieKey = req.cookies.get("nvidia_text_key")?.value;
    const apiKey = cookieKey || process.env.NVIDIA_TEXT_API_KEY;

    const generator = apiKey ? callNvidiaNIM : callGeminiFlash;
    const authKey = apiKey || "INTERNAL_FALLBACK";


    const systemPrompt = `You are a world-class Social Media Growth Hacker and Creative Copywriter.
Your goal is to write content that feels 100% HUMAN and 0% AI.

RULES:
- NEVER use words like: "Revolutionize", "Unlock", "Discover", "Game-changer", "Elevate".
- Use punchy, short sentences.
- Use a "Hook -> Value -> Action" structure.
- If a "Story Context" is provided, weave it naturally into the start of the copy.
- Match the culture of the platform (${platform}).`;

    // ─── Caption Generation ───────────────────────────────────────────────────
    if (type === "caption") {
      const raw = await generator(
        authKey,
        [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Write a high-converting ${platform} caption for: ${productName}.
Target: ${audience}
Category: ${taxonomy}
Tone: ${tone}
${storyContext ? `Real-life Story Context: "${storyContext}"` : ""}

Return ONLY a valid JSON object with exactly these keys: { "caption": "...", "hashtags": ["...", "..."] }`,
          },
        ]
      );

      let data: { caption?: string; hashtags?: string[] } = {};
      try {
        // Attempt to extract JSON if encapsulated in markdown backticks
        const cleanJson = raw.includes("```json") 
          ? raw.split("```json")[1].split("```")[0].trim()
          : raw.includes("```") 
            ? raw.split("```")[1].split("```")[0].trim() 
            : raw.trim();
            
        data = JSON.parse(cleanJson);
      } catch {
        // Ultimate Fallback: regex search for caption and hashtags if JSON fails
        data = { 
          caption: raw.replace(/{|}|"caption":|"hashtags":|\[|\]/g, "").trim(), 
          hashtags: [] 
        };
      }

      return NextResponse.json({ ...data, type: "caption" });
    }

    // ─── Script Generation ────────────────────────────────────────────────────
    if (type === "script") {
      const scriptRaw = await generator(authKey, [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Write a 45-second high-energy video script for: ${productName}.
Target: ${audience}
Tone: ${tone}
${storyContext ? `Include this human detail: "${storyContext}"` : ""}

Format: Markdown with scene headers like "Scene 1: [Visual Desc]" followed by spoken lines.`,
        },
      ]);

      const parsedScenes = scriptRaw
        .split(/\n/)
        .filter((l: string) => /scene\s*\d/i.test(l.trim()))
        .map((l: string) => l.trim().replace(/^scene\s*\d\s*[:\-]\s*/i, ""));

      return NextResponse.json({
        type: "script",
        fullScript: scriptRaw,
        scenes: parsedScenes.length > 0 ? parsedScenes : ["Intro", "Feature Demo", "CTA"],
        durationEstimate: "~45 sec",
      });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "NVIDIA NIM generation failed.";
    const status = (err as { status?: number })?.status || 500;
    console.error("[generate] NVIDIA NIM error:", message);
    return NextResponse.json({ error: message }, { status });
  }
}
