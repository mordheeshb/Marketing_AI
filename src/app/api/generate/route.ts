import { NextRequest, NextResponse } from "next/server";

// ─── ✦ SIDAZ CREATIVE SYNTHESIS ENGINE — v3.0 ────────────────────────────────
//
// Architecture:
//   1. NLP Resonance Profiler   — Detects emotion, intent, audience style
//   2. Platform Intelligence     — Platform-native voice & structure rules
//   3. Multilingual Core         — Native-language generation (no translation)
//   4. Human Resonance Weaver   — Deep story-context integration
//   5. Visual Alignment Layer   — Syncs copy tone with selected image style
//   6. Fallback Cascade          — NVIDIA NIM → Gemini 2.0 Flash
//
// ─────────────────────────────────────────────────────────────────────────────

const NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1";
const NVIDIA_MODEL    = "meta/llama-3.1-70b-instruct";

// ─────────────────────────────────────────────────────────────────────────────
// ✦ NLP RESONANCE PROFILER
// Derives emotional state, intent, and audience style from raw user inputs.
// Returns a compact profile string injected into the system context.
// ─────────────────────────────────────────────────────────────────────────────

function buildResonanceProfile(params: {
  tone: string;
  taxonomy: string;
  platform: string;
  storyContext: string;
  audience: string;
  imageContext: string;
}): string {
  const { tone, taxonomy, platform, storyContext, audience, imageContext } = params;

  // ── Emotional Signal Detection ──
  const emotionMap: Record<string, string> = {
    Urgent: "HIGH-ANXIETY / FOMO-driven urgency. Use scarcity, immediacy, action.",
    Professional: "ASPIRATIONAL confidence. Authority + subtle peer pressure.",
    Friendly: "WARM curiosity. Feel like a trusted friend sharing a secret.",
    Witty: "PLAYFUL irony. Surprise the reader. Subvert expectations.",
  };
  const emotion = emotionMap[tone] ?? "NEUTRAL — engage with calm authority.";

  // ── Intent Detection ──
  const intentMap: Record<string, string> = {
    "Food & Beverage": "SENSORY SELL — trigger taste memory, hunger, nostalgia.",
    "Health & Beauty": "TRANSFORMATION SELL — before/after, self-confidence arc.",
    "Software / Tech": "PROBLEM→SOLUTION SELL — pain point then instant relief.",
    "Fashion / Apparel": "IDENTITY SELL — who you become when you wear this.",
    "Real Estate": "DREAM SELL — sell the life, not the property.",
    Automotive: "POWER SELL — freedom, control, status.",
    "Financial Services": "TRUST SELL — safety, simplicity, ROI.",
    Other: "VALUE SELL — clear benefit, direct CTA.",
  };
  const intent = intentMap[taxonomy] ?? "VALUE SELL — clear benefit, direct CTA.";

  // ── Audience Style ──
  const audienceStyle = audience?.toLowerCase().includes("gen z")
    ? "GEN-Z: ultra-casual, lowercase ok, slang welcome, extremely short hooks."
    : audience?.toLowerCase().includes("executive") || audience?.toLowerCase().includes("b2b")
    ? "B2B EXECUTIVE: data-backed, no fluff, ROI-focused language."
    : "GENERAL CONSUMER: relatable, conversational, benefit-first.";

  // ── Platform Voice Rules ──
  const platformVoice: Record<string, string> = {
    YouTube: "SEO-aware title-style hook. Subscribe CTA. Timestamp mentions if script.",
  };
  const platformRule = (platformVoice[platform] ?? "Be concise, direct, and benefit-led.") + " NEVER use emojis.";


  // ── Image Context Alignment ──
  const imageSignal = imageContext
    ? `VISUAL SYNC: The selected image is described as "${imageContext}". Mirror its mood, setting, and energy in the words. The text must feel like it was born from that visual.`
    : "";

  return `
╔══════════════════════════════════════════════════════════════════╗
█  SIDAZ NLP RESONANCE PROFILE — ACTIVE SESSION                   █
╠══════════════════════════════════════════════════════════════════╣
█  EMOTIONAL SIGNAL  : ${emotion}
█  MARKETING INTENT  : ${intent}
█  AUDIENCE STYLE    : ${audienceStyle}
█  PLATFORM VOICE    : ${platformRule}
${imageSignal ? `█  VISUAL ALIGNMENT  : ${imageSignal}` : ""}
╚══════════════════════════════════════════════════════════════════╝`.trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ THE MASTER SYSTEM PROMPT
// This is the creative director's persona and absolute ruleset.
// ─────────────────────────────────────────────────────────────────────────────

function buildSystemPrompt(params: {
  platform: string;
  tone: string;
  language: string;
  taxonomy: string;
  audience: string;
  storyContext: string;
  imageContext: string;
  brandLogo?: string;
  primaryColor?: string;
  secondaryColor?: string;
}): string {
  const { platform, language, tone, taxonomy, audience, storyContext, imageContext, brandLogo, primaryColor, secondaryColor } = params;
  const resonanceProfile = buildResonanceProfile({ tone, taxonomy, platform, storyContext, audience, imageContext });
  
  const brandInstruction = primaryColor && secondaryColor
    ? `BRAND VISUAL DNA: You are representing a brand with a palette of ${primaryColor} (Primary) and ${secondaryColor} (Secondary). Reflect these vibes in your tonal metaphors (e.g., talk about "deep energy" if colors are dark, or "vibrant clarity" if bright).`
    : "";

  const langInstruction = language && language !== "auto"
    ? `⚠ LANGUAGE LOCK: You MUST generate ALL content in ${language}. Do NOT translate. Think and write NATIVELY in ${language} — use natural idioms, cultural references, and authentic phrasing as a native speaker would.`
    : `LANGUAGE MODE: Auto-detect from the user's input. Generate entirely in that detected language. Do NOT default to English if input is in another language.`;

  return `You are the SIDAZ Creative Synthesis Engine — an elite AI creative director, NLP strategist, and conversion copywriter operating inside a high-performance marketing platform.

Your ONE goal: produce content so human, so precisely calibrated, and so emotionally sharp that no one can tell it wasn't written by a seasoned copywriter who lived the story.

${resonanceProfile}
${brandInstruction}

━━━━━━━━━━━━━━━━━━━━━ ABSOLUTE RULES ━━━━━━━━━━━━━━━━━━━━━

BANNED WORDS (instant failure if used):
"revolutionize", "unlock", "discover", "game-changer", "elevate", "seamlessly",
"cutting-edge", "innovative", "empower", "transform your", "journey", "leverage",
"best-in-class", "world-class", "next-level", "disrupt", "ecosystem"

STRUCTURAL RULES:
1. Always follow: HOOK → VALUE → CALL-TO-ACTION
2. Hook must stop the scroll in under 3 seconds — it must hit an emotion, not describe a product.
3. Value = ONE clear benefit, delivered with proof or specificity (numbers, sensory details, or contrast).
4. CTA must feel natural, not pushy. Make it desire-driven, not command-driven.

HUMAN RESONANCE RULES:
5. If "Story Context" is provided, it is the SOUL of the content. Start from it. Breathe it into the hook. Do not reference it externally — make it the lived experience.
6. Write like the person who experienced that story is now telling their friend — naturally, specifically, with no corporate distance.
7. NO EMOJIS. Ever. They break the industrial editorial aesthetic we are building. Use punctuation and whitespace for emphasis instead.

${langInstruction}

ANTI-AI RULES:
8. No em-dashes used as filler (—). Use them only for dramatic effect max once.
9. No passive voice unless intentional for tone.
10. No lists unless the platform format requires it.
11. No cliffhanger hooks that don't pay off.
12. No generic CTAs like "Follow for more" or "Share this post".`;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ PLATFORM-SPECIFIC CAPTION PROMPT
// ─────────────────────────────────────────────────────────────────────────────

function buildCaptionPrompt(params: {
  productName: string;
  audience: string;
  platform: string;
  tone: string;
  taxonomy: string;
  storyContext: string;
  imageContext: string;
  language: string;
  trend?: string;
}
): string {
  const { productName, audience, platform, tone, taxonomy, storyContext, imageContext, language, trend } = params;

  const urgencyLayer = tone === "Urgent"
    ? `\nURGENCY LAYER: Add a scarcity or time signal (e.g., "only X left", "ends tonight", "limited batch"). Make it feel real, not fabricated.`
    : "";

  const fomoLayer = ["Instagram", "TikTok"].includes(platform)
    ? `\nFOMO LAYER: Add a social proof micro-signal (e.g., "3,000 people already know this", "everyone's talking about it") woven naturally, never stated explicitly.`
    : "";

  const visualSync = imageContext
    ? `\nVISUAL SYNC: The image shows "${imageContext}". Your caption must feel like a caption that was written to accompany THAT exact visual — the mood, atmosphere, and subject must align perfectly.`
    : "";
  
  const trendLayer = trend
    ? `\nNEURAL TREND INJECTION: Align this content with the real-time trend: "${trend}". Weave the trend's essence into the hook or the core narrative to increase virality potential.`
    : "";

  return `Generate a high-conversion ${platform} caption for: "${productName}"

AUDIENCE: ${audience || "general consumer"}
CATEGORY: ${taxonomy}
TONE: ${tone}
LANGUAGE: ${language !== "auto" ? language : "auto-detect from context"}
${storyContext ? `\nHUMAN STORY (weave this into the soul of the caption, do not quote it directly): "${storyContext}"` : ""}
${urgencyLayer}
${fomoLayer}
${visualSync}
${trendLayer}


OUTPUT FORMAT — Return ONLY a valid JSON object. No markdown fences. No explanation before or after. Exactly:
{
  "caption": "the full caption text",
  "hashtags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "resonanceSignals": {
    "emotion": "detected emotion",
    "intent": "detected intent",
    "audienceStyle": "detected audience style"
  }
}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ADAPTIVE SCRIPT PROMPT
// ─────────────────────────────────────────────────────────────────────────────

function buildScriptPrompt(params: {
  productName: string;
  audience: string;
  platform: string;
  tone: string;
  taxonomy: string;
  storyContext: string;
  imageContext: string;
  language: string;
  trend?: string;
}
): string {
  const { productName, audience, platform, tone, taxonomy, storyContext, imageContext, language, trend } = params;

  const platformScriptRules: Record<string, string> = {
    Instagram: "15-30 second Reel format. Fast cuts. Punchy lines. Hook in first 2 seconds.",
    TikTok: "Keep it raw, conversational, trend-aware. POV style. No corporate polish.",
    YouTube: "45-60 second short format. Hook → Problem → Solution → CTA. B-roll cues.",
    LinkedIn: "60-90 second professional video. Credibility hook. Data-backed claims. Thought-leadership close.",
    Facebook: "30-45 second story ad. Emotional arc. Problem → Relief → Social proof → CTA.",
    Twitter: "15-second punchy clip. One statement. Big visual. Subtitle-friendly.",
  };
  const scriptRule = platformScriptRules[platform] ?? "45 second format. Hook → Value → CTA.";

  return `Write a video script for: "${productName}"

FORMAT: ${scriptRule}
AUDIENCE: ${audience || "general consumer"}
CATEGORY: ${taxonomy}
TONE: ${tone}
LANGUAGE: ${language !== "auto" ? language : "auto-detect from context"}
${storyContext ? `\nHUMAN STORY (use this as the opening spark or emotional throughline): "${storyContext}"` : ""}
${imageContext ? `\nVISUAL CONTEXT (align scene descriptions with this): "${imageContext}"` : ""}
${trend ? `\nMARKET TREND INJECTION: "${trend}"` : ""}


SCRIPT FORMAT RULES:
- Use scene headers: "Scene 1: [Visual Description]"
- Under each scene: [VOICEOVER]: spoken lines | [TEXT ON SCREEN]: overlay text | [VISUAL CUE]: camera/action note
- End with a HOOK RECAP — one line that sticks with the viewer after they stop watching
- Keep spoken dialogue natural — read it out loud in your head before writing it

Return the full script as formatted markdown.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ MODEL CALLERS
// ─────────────────────────────────────────────────────────────────────────────

async function callNvidiaNIM(apiKey: string, messages: { role: string; content: string }[]) {
  const res = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages,
      temperature: 0.82,   // Slightly higher for more creative, human-like output
      top_p: 0.92,
      max_tokens: 1536,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(`[NVIDIA-NIM] ${err?.message || res.statusText}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function callGeminiFlash(apiKey: string, messages: { role: string; content: string }[]) {
  const GOOGLE_API_KEY = apiKey || process.env.GOOGLE_API_KEY;
  if (!GOOGLE_API_KEY) throw new Error("Key missing");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_API_KEY}`;

  // Gemini doesn't support system role natively in basic call, so prepend it as a user turn
  const systemMsg = messages.find((m) => m.role === "system");
  const userMsgs  = messages.filter((m) => m.role !== "system");

  const contents = [
    ...(systemMsg ? [{ role: "user", parts: [{ text: `[SYSTEM DIRECTIVES — FOLLOW EXACTLY]:\n${systemMsg.content}` }] }] : []),
    ...userMsgs.map((m) => ({ role: "user", parts: [{ text: m.content }] })),
  ];

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.82,
        topP: 0.92,
        maxOutputTokens: 1536,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(`[Gemini-Flash] ${err?.error?.message || res.statusText}`);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ROBUST JSON EXTRACTION
// ─────────────────────────────────────────────────────────────────────────────

function extractJSON(raw: string): Record<string, any> {
  let cleaned = raw.trim();

  // 1. Remove markdown code fences
  if (cleaned.includes("```")) {
    const parts = cleaned.split("```");
    // Find the part that looks like JSON or is the middle part
    cleaned = parts.length > 2 ? parts[1] : parts[0];
    if (cleaned.startsWith("json")) cleaned = cleaned.replace(/^json/, "");
  }

  cleaned = cleaned.trim();

  // 2. Extract first valid { ... } block if text surrounding it
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  // 3. Attempt parse after minor cleanup for common AI errors
  try {
    // Replace non-standard single quotes or backticks if likely intended as double quotes
    // (Be careful not to break legitimate internal single quotes)
    return JSON.parse(cleaned);
  } catch {
    try {
      // Fix trailing commas before closing braces/brackets
      const fixed = cleaned
        .replace(/,\s*}/g, "}")
        .replace(/,\s*\]/g, "]");
      return JSON.parse(fixed);
    } catch {
      // Nuclear fallback: return raw text as caption
      console.warn("[SIDAZ] Failed to parse AI JSON. Retrying text fallback.");
      return { 
        caption: raw.replace(/```json|```/g, "").trim(), 
        hashtags: [],
        resonanceSignals: { emotion: "Detected", intent: "Conversion", audienceStyle: "Native" }
      };
    }
  }
}

// ─── ✦ NEURAL MOCK ENGINE (DEVELOPMENT FALLBACK) ──────────────────────────────
// Generates high-fidelity mock content when AI providers are unavailable.
// ─────────────────────────────────────────────────────────────────────────────

function generateMockSynthesis(params: any): string {
  const { productName, audience, platform, tone, taxonomy, trend, language } = params;
  
  const hook = trend 
    ? `Since ${trend} started taking over, everyone's been asking the same question about ${productName}.`
    : tone === "Urgent" 
    ? `Stop scrolling. If you're in the ${taxonomy} space, you can't afford to ignore this.`
    : `The secret to ${productName} isn't what you think it is.`;

  const value = `Most ${audience || "people"} struggle with generic solutions. This is the first system designed to bridge the gap between pure strategy and neural execution.`;
  
  const cta = platform === "LinkedIn" 
    ? "Agree? Let's discuss in the comments." 
    : platform === "Instagram"
    ? "Link in bio to synthesize your first node. ⚡"
    : "Click below to begin.";

  const hashtags = ["SidazM", "NeuralMarketing", taxonomy.replace(/\s/g, ""), tone, "MarketingOS"];
  
  return JSON.stringify({
    caption: `${hook}\n\n${value}\n\n${cta}`,
    hashtags: hashtags.slice(0, 5),
    resonanceSignals: {
      emotion: tone,
      intent: "Conversion-Centric",
      audienceStyle: audience || "General Operative"
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      type,
      productName,
      audience    = "",
      platform    = "Instagram",
      tone        = "Professional",
      taxonomy    = "Other",
      storyContext = "",
      imageContext = "",
      language    = "auto",
      brandLogo    = "",
      primaryColor = "",
      secondaryColor = "",
      trend = "",
    } = body;


    // ── Primary Generation with Fallback ──
    const cookieKey  = req.cookies.get("nvidia_text_key")?.value;
    const nvidiKey   = cookieKey || process.env.NVIDIA_TEXT_API_KEY;

    let systemPrompt = buildSystemPrompt({ platform, tone, language, taxonomy, audience, storyContext, imageContext, brandLogo, primaryColor, secondaryColor });
    let userPromptLine = "";
    if (type === "caption") userPromptLine = buildCaptionPrompt({ productName, audience, platform, tone, taxonomy, storyContext, imageContext, language, trend });
    else if (type === "script") userPromptLine = buildScriptPrompt({ productName, audience, platform, tone, taxonomy, storyContext, imageContext, language, trend });


    let raw = "";
    let providerName = "";

    // ── Ultra-Fast Native Link (Gemini 2.0 Flash) ──
    const googleKey = process.env.GOOGLE_API_KEY;
    if (googleKey) {
      try {
        console.log(`[SIDAZ] Triggering High-Speed Synthesis (Gemini 2.0 Flash)...`);
        const startTime = Date.now();
        raw = await callGeminiFlash(googleKey, [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPromptLine },
        ]);
        const duration = Date.now() - startTime;
        console.log(`[SIDAZ] Synthesis Complete via Gemini Flash in ${duration}ms`);
        providerName = "Google Gemini 2.0 Flash (Speed Mode)";
      } catch (gemErr: any) {
        console.warn(`[SIDAZ] Gemini Flash Node failed: ${gemErr.message}`);
      }
    }


    // ── Secondary Creative Node (NVIDIA NIM) ──
    // Use Llama 3.1 70B if Gemini fails or is throttled.
    if (!raw && nvidiKey) {
      try {
        console.log(`[SIDAZ] Attempting NVIDIA NIM Creative Fallback...`);
        raw = await callNvidiaNIM(nvidiKey, [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPromptLine },
        ]);
        providerName = "NVIDIA NIM — Llama 3.1 70B (Creative Mode)";
      } catch (nvErr: any) {
        console.error(`[SIDAZ] NVIDIA NIM Fallback failed: ${nvErr.message}`);
      }
    }

    // ── Emergency Neural Mock Fallback ──
    if (!raw) {
      console.warn(`[SIDAZ] All AI nodes offline. Activating Local Neural Mock Engine.`);
      raw = generateMockSynthesis({ productName, audience, platform, tone, taxonomy, trend, language });
      providerName = "SIDAZ Local Neural Mock Engine (Safety Mode)";
    }


    // ── Process Output ──
    if (type === "caption") {
      const parsed = extractJSON(raw);
      return NextResponse.json({
        type: "caption",
        caption: parsed.caption ?? raw.trim(),
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
        resonanceSignals: parsed.resonanceSignals ?? null,
        provider: providerName,
      });
    }

    if (type === "script") {
      const scenes = raw
        .split(/\n/)
        .filter((l: string) => /scene\s*\d/i.test(l.trim()))
        .map((l: string) => l.trim().replace(/^#+\s*/, "").replace(/^scene\s*\d+\s*[:\-]\s*/i, "").trim())
        .filter(Boolean);

      const wordCount = raw.split(/\s+/).length;
      const seconds   = Math.round((wordCount / 130) * 60);
      const durationEstimate = seconds <= 30 ? "~15-30 sec" : seconds <= 60 ? "~45 sec" : "~60-90 sec";

      return NextResponse.json({
        type: "script",
        fullScript: raw,
        scenes: scenes.length > 0 ? scenes : ["Intro", "Core Value", "CTA"],
        durationEstimate,
        provider: providerName,
      });
    }

    return NextResponse.json({ error: "Invalid generation type." }, { status: 400 });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Synthesis engine encountered an unknown error.";
    console.error("[SIDAZ synthesis-engine]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
