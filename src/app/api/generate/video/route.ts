import { NextRequest, NextResponse } from "next/server";

// ─── ✦ SIDAZ VIDEO SYNTHESIS ENGINE — Runway Gen-3 + LLM Scenes ─────────────
//
// Pipeline:
//   1. LLM (NVIDIA NIM / Gemini) → Generate structured cinematic scene breakdown
//   2. Runway ML Gen-3 Alpha     → Start async video generation from image + prompt
//   3. Return { scenes, taskId } → Client polls /api/generate/video/status
//
// ─────────────────────────────────────────────────────────────────────────────

export const maxDuration = 60;
export const runtime = "nodejs";

function safeEnv(key: string): string {
  return (process.env[key] ?? "").replace(/\0/g, "").replace(/^\uFEFF/, "").trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 1: Generate cinematic scene breakdown via LLM
// ─────────────────────────────────────────────────────────────────────────────

async function generateScenes(params: {
  productName: string;
  taxonomy: string;
  tone: string;
  platform: string;
  audience: string;
  storyContext: string;
  imageContext: string;
  language: string;
  primaryColor?: string;
  secondaryColor?: string;
}): Promise<string> {
  const { productName, taxonomy, tone, platform, audience, storyContext, imageContext, language, primaryColor, secondaryColor } = params;

  const colorInstruction = primaryColor && secondaryColor
    ? `BRAND VISUAL IDENTITY: Primary Color ${primaryColor}, Secondary Color ${secondaryColor}. Use these for lighting accents, text overlays, and atmospheric color grading in every scene.`
    : "";

  // ... same duration logic
  const platformDuration: Record<string, string> = {
    Instagram: "15-30 second Reel",
    TikTok: "15-30 second clip, fast-cut, POV-style",
    YouTube: "45-60 second Short",
    LinkedIn: "60-90 second professional video",
    Facebook: "30-45 second Story ad",
    Twitter: "15 second punchy clip",
  };
  const duration = platformDuration[platform] ?? "30-45 second video";

  const langInstruction = language !== "auto"
    ? `LANGUAGE: Write ALL spoken text (voiceover lines) in ${language}. Think natively.`
    : "LANGUAGE: Auto-detect from context and write natively.";

  const systemPrompt = `You are a cinematic video director and emotional copywriter for a premium marketing platform.
Generate structured, emotionally powerful video scenes that feel like a Super Bowl commercial.
${langInstruction}
${colorInstruction}
BANNED WORDS: "revolutionize", "unlock", "transform", "game-changer", "empower", "seamlessly", "innovative"`;


  const userPrompt = `Create a ${duration} video script for: "${productName}"

CATEGORY: ${taxonomy}
PLATFORM: ${platform}
TONE: ${tone}
AUDIENCE: ${audience || "general consumer"}
${storyContext ? `STORY CONTEXT (soul of the video): "${storyContext}"` : ""}
${imageContext ? `VISUAL REFERENCE (match this aesthetic): "${imageContext}"` : ""}

Generate EXACTLY 3-4 scenes. For each scene, output a JSON object. Return ONLY a valid JSON array:

[
  {
    "sceneNumber": 1,
    "title": "Scene title (2-4 words)",
    "durationSeconds": 8,
    "visualPrompt": "Detailed cinematic image/video description for AI generation — lighting, camera angle, subject, environment, mood, movement",
    "voiceover": "The spoken line(s) — emotionally charged, human, natural pacing. In the correct language.",
    "cameraDirection": "e.g., Slow push-in, tracking shot from left, handheld intimate",
    "textOnScreen": "Optional overlay text (short, punchy) or empty string",
    "emotionTrigger": "The primary emotion this scene should create in the viewer"
  }
]`;

  // Try NVIDIA NIM first, fall back to Gemini
  const nvidiaKey = safeEnv("NVIDIA_TEXT_API_KEY");
  let rawText = "";

  if (nvidiaKey) {
    try {
      const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${nvidiaKey}`,
        },
        body: JSON.stringify({
          model: "meta/llama-3.1-70b-instruct",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.8,
          max_tokens: 2048,
        }),
        signal: AbortSignal.timeout(30000),
      });
      if (res.ok) {
        const data = await res.json();
        rawText = data.choices?.[0]?.message?.content ?? "";
      }
    } catch (e) {
      console.warn("[video] NVIDIA failed:", e);
    }
  }

  // Gemini fallback
  if (!rawText) {
    const googleKey = safeEnv("GOOGLE_API_KEY");
    if (googleKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${googleKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
            }],
            generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
          }),
          signal: AbortSignal.timeout(30000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      }
    }
  // Emergency Neural Mock Scene Generator
  if (!rawText) {
    console.warn("[video] No LLM provider available for scenes. Using Mock Generator.");
    return JSON.stringify([
      { sceneNumber: 1, title: "Neural Opening", durationSeconds: 5, visualPrompt: `Cinematic macro of ${productName} in ${tone} style`, voiceover: `In a world of noise, ${productName} is the signal.`, cameraDirection: "Slow push-in", textOnScreen: "THE SIGNAL", emotionTrigger: "Curiosity" },
      { sceneNumber: 2, title: "Strategic Synthesis", durationSeconds: 8, visualPrompt: `High-tech neural network visualization with ${productName}`, voiceover: "Precision matters. Narrative matters.", cameraDirection: "Orbital motion", textOnScreen: "PRECISION", emotionTrigger: "Trust" },
      { sceneNumber: 3, title: "Operational Close", durationSeconds: 5, visualPrompt: `Human hand interacting with ${productName}`, voiceover: "Deploy your future today.", cameraDirection: "Intimate close-up", textOnScreen: "DEPLOY NOW", emotionTrigger: "Urgency" },
    ]);
  }

  return rawText;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 2: Parse LLM JSON response into structured scenes
// ─────────────────────────────────────────────────────────────────────────────

interface VideoScene {
  sceneNumber: number;
  title: string;
  durationSeconds: number;
  visualPrompt: string;
  voiceover: string;
  cameraDirection: string;
  textOnScreen: string;
  emotionTrigger: string;
}

function parseScenes(raw: string): VideoScene[] {
  // Strip markdown fences
  let cleaned = raw;
  if (raw.includes("```json")) cleaned = raw.split("```json")[1].split("```")[0].trim();
  else if (raw.includes("```")) cleaned = raw.split("```")[1].split("```")[0].trim();

  // Find JSON array
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(cleaned.slice(start, end + 1));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch { /* continue */ }
  }

  // Emergency fallback scenes
  return [
    { sceneNumber: 1, title: "Opening Hook", durationSeconds: 5, visualPrompt: "Wide establishing cinematic shot", voiceover: "This changes everything.", cameraDirection: "Slow push-in", textOnScreen: "", emotionTrigger: "Curiosity" },
    { sceneNumber: 2, title: "Core Value", durationSeconds: 10, visualPrompt: "Product hero shot", voiceover: "Built for the moments that matter.", cameraDirection: "Orbital 360 shot", textOnScreen: "", emotionTrigger: "Trust" },
    { sceneNumber: 3, title: "Call to Action", durationSeconds: 5, visualPrompt: "Lifestyle integration shot", voiceover: "Start now.", cameraDirection: "Handheld intimate close-up", textOnScreen: "Shop Now", emotionTrigger: "Urgency" },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 3: Kick off Runway Gen-3 video generation (async task)
// ─────────────────────────────────────────────────────────────────────────────

async function startRunwayVideo(params: {
  promptText: string;
  imageUrl?: string;
}): Promise<string> {
  const { promptText, imageUrl } = params;

  const RUNWAY_API_KEY = safeEnv("RUNWAY_API_KEY");
  if (!RUNWAY_API_KEY) {
    console.warn("[video] RUNWAY_API_KEY missing. Returning Neural Mock Task.");
    return `mock_task_${Date.now()}`;
  }


  console.log("[video] 🎬 Starting Runway Gen-3 task...");

  const res = await fetch("https://api.dev.runwayml.com/v1/image_to_video", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RUNWAY_API_KEY}`,
      "Content-Type": "application/json",
      "X-Runway-Version": "2024-11-06",
    },
    body: JSON.stringify({
      model: "gen3a_turbo",
      promptText: promptText.slice(0, 1000),
      promptImage: imageUrl || "",
      duration: 10,
      aspectRatio: "16:9",
      watermark: false,
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Runway API ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  if (!data.id) {
    throw new Error(`Runway response missing task ID: ${JSON.stringify(data)}`);
  }

  console.log("[video] ✅ Runway task started:", data.id);
  return data.id;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      productName,
      taxonomy    = "Other",
      tone        = "Professional",
      platform    = "Instagram",
      audience    = "",
      storyContext = "",
      imageContext = "",
      language    = "auto",
      imageUrl    = "",   // ← Pass the generated poster URL for Runway
    } = body;

    if (!productName?.trim()) {
      return NextResponse.json({ error: "Product Name is required." }, { status: 400 });
    }

    // ── Step 1: Generate scenes (immediate, ~3s) ──
    const rawText = await generateScenes({
      productName, taxonomy, tone, platform, audience, storyContext, imageContext, language,
      primaryColor: body.primaryColor, secondaryColor: body.secondaryColor,
    });
    const scenes = parseScenes(rawText);

    // Build full voiceover script from all scenes
    const fullVoiceover = scenes.map((s) => s.voiceover).join("\n\n");
    const totalDuration = scenes.reduce((acc, s) => acc + (s.durationSeconds ?? 8), 0);

    // ── Step 2: Start Runway video task (non-blocking) ──
    // Use the first scene's visual prompt + the product image
    const runwayPrompt = scenes[0]?.visualPrompt ?? `Cinematic commercial video for ${productName}`;
    const taskId = await startRunwayVideo({
      promptText: runwayPrompt,
      imageUrl: imageUrl || undefined,
    });

    return NextResponse.json({
      scenes,
      fullVoiceover,
      totalDuration: `${totalDuration}s`,
      taskId,            // null if Runway not configured or failed
      hasVideo: !!taskId,
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Video generation failed";
    console.error("[video] 💥", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
