import { NextRequest, NextResponse } from "next/server";

// ─── ✦ SIDAZ VISUAL SYNTHESIS ENGINE — v4.0 (Stability AI) ──────────────────
//
// Pipeline:
//   1. Gemini 2.0 Flash  → Craft a cinematic image prompt (rich visual description)
//   2. Stability AI Core → Render the image (premium, real AI generation)
//   3. Pollinations FLUX → Fallback if Stability AI quota exceeded
//   4. Picsum Category  → Emergency fallback (always works)
//
// ─────────────────────────────────────────────────────────────────────────────

export const maxDuration = 60;
export const runtime = "nodejs";

function safeEnv(key: string): string {
  return (process.env[key] ?? "").replace(/\0/g, "").replace(/^\uFEFF/, "").trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 1: Build a cinematic visual prompt via Gemini 2.0 Flash
// ─────────────────────────────────────────────────────────────────────────────

async function buildImagePrompt(params: {
  productName: string;
  taxonomy: string;
  tone: string;
  platform: string;
  storyContext?: string;
  imageContext?: string;
  content?: string;
  primaryColor?: string;
  secondaryColor?: string;
}): Promise<string> {
  const { productName, taxonomy, tone, platform, storyContext, imageContext, content, primaryColor, secondaryColor } = params;
  const GOOGLE_API_KEY = safeEnv("GOOGLE_API_KEY");

  const colorInstruction = primaryColor && secondaryColor
    ? `BRAND PALETTE: Incorporate ${primaryColor} (primary) and ${secondaryColor} (secondary) into the cinematic lighting, accent glows, or background atmospherics.`
    : "";

  const toneStyles: Record<string, string> = {
    Professional: "ultra-clean minimalist studio, white infinity cove, cold blue-white side lighting, chrome and glass textures",
    Urgent: "dramatic dark stormy background, intense amber rim light, high contrast, tension in atmosphere",
    Friendly: "warm golden hour sunlight, organic natural setting, shallow bokeh, pastel color palette",
    Witty: "vivid pop-art color explosion, bold contrasting tones, editorial magazine composition, playful angles",
  };
  const categoryStyles: Record<string, string> = {
    "Food & Beverage": "extreme close-up macro, glistening textures, steam or condensation, warm appetizing lighting",
    "Health & Beauty": "clean minimalist white background, soft diffused light, skin-like natural textures",
    "Fashion / Apparel": "editorial couture shoot, dramatic shadows, high-contrast studio or urban environment",
    "Automotive": "low-angle power shot, wet asphalt reflection, dramatic sky, motion blur on background",
    "Real Estate": "architectural golden hour exterior, interior warm ambient light, wide-angle depth",
    "Financial Services": "sleek glass office, subtle blur, dark premium palette, minimal abstract",
    "Software / Tech": "glowing dark UI screens, neon accent lights, holographic depth",
    Other: "premium product hero shot, minimal studio, clean background",
  };

  const visualStyle = toneStyles[tone] ?? "cinematic studio lighting, premium aesthetic";
  const catStyle = categoryStyles[taxonomy] ?? "premium product hero shot";

  const defaultPrompt = `Hyper-realistic commercial hero shot of ${productName}. ${catStyle}. ${visualStyle}. 50mm lens shallow depth of field, 8K resolution, award-winning photography, no text no watermarks no logos`;

  if (!GOOGLE_API_KEY) return defaultPrompt;

  try {
    const brief = [
      `PRODUCT: ${productName}`,
      `CATEGORY: ${taxonomy} → style: ${catStyle}`,
      `TONE: ${tone} → visual: ${visualStyle}`,
      `PLATFORM: ${platform}`,
      colorInstruction,
      storyContext ? `STORY CONTEXT (weave this into atmosphere): "${storyContext}"` : "",
      imageContext ? `USER IMAGE CONTEXT (mirror exactly): "${imageContext}"` : "",
      content ? `AD COPY (align visual mood): "${content}"` : "",
    ].filter(Boolean).join("\n");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an elite Commercial Creative Director briefing Stability AI's image model.

${brief}

Write ONE precise, richly detailed Stable Diffusion image generation prompt following these rules:
1. Make "${productName}" the unmistakable HERO (center frame, sharp focus).
2. Describe exact lighting: source, direction, quality (e.g., "soft octabox left key, hair light from above, dark fill").
3. Specify materials and textures: reflections, translucency, grain, finish. Use the brand colors for accents.
4. Set atmosphere: time of day, environment, color temperature.
5. Camera: focal length, aperture, perspective.
6. Quality tags: photorealistic, 8K, studio quality, award-winning photography.
7. Negative end: (no text, no watermarks, no logos, no people faces, no UI elements)
8. Output ONLY the prompt string. No explanation.`
            }]
          }],
          generationConfig: { temperature: 0.85, maxOutputTokens: 400 },
        }),
      }
    );

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text && text.length > 40) return text;
    }
  } catch (e) {
    console.warn("[poster] Gemini prompt failed:", e);
  }

  return defaultPrompt;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 2A: Stability AI Core — Real AI image generation
// ─────────────────────────────────────────────────────────────────────────────

async function generateWithStabilityAI(prompt: string): Promise<string> {
  const STABILITY_API_KEY = safeEnv("STABILITY_API_KEY");
  if (!STABILITY_API_KEY) throw new Error("STABILITY_API_KEY not configured");

  const formData = new FormData();
  formData.append("prompt", prompt.slice(0, 2000)); // Stability AI max prompt length
  formData.append("aspect_ratio", "1:1");
  formData.append("output_format", "jpeg");
  formData.append("seed", String(Math.floor(Math.random() * 4294967294)));

  const res = await fetch("https://api.stability.ai/v2beta/stable-image/generate/core", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STABILITY_API_KEY}`,
      Accept: "application/json",
      // DO NOT set Content-Type manually — FormData sets multipart/form-data + boundary
    },
    body: formData,
    signal: AbortSignal.timeout(55000),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    const msg = err?.errors?.[0] ?? err?.message ?? res.statusText;
    throw new Error(`Stability AI: ${res.status} — ${msg}`);
  }

  const data = await res.json();

  if (data.finish_reason === "CONTENT_FILTERED") {
    throw new Error("Stability AI: prompt filtered. Adjust your description.");
  }
  if (!data.image) {
    throw new Error("Stability AI returned no image data.");
  }

  // Return as base64 data URL
  return `data:image/jpeg;base64,${data.image}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 2B: Pollinations FLUX — Free fallback (CDN URL, no server download)
// ─────────────────────────────────────────────────────────────────────────────

async function generateWithPollinations(prompt: string): Promise<string> {
  const seed = Math.floor(Math.random() * 999999);
  const encoded = encodeURIComponent(prompt.slice(0, 1500));
  const imageUrl = `https://image.pollinations.ai/prompt/${encoded}?width=1024&height=1024&seed=${seed}&model=flux&nologo=true&enhance=true`;

  // Quick reachability test (thumbnail size)
  const check = await fetch(
    `https://image.pollinations.ai/prompt/${encoded}?width=64&height=64&seed=${seed}&model=flux&nologo=true`,
    { redirect: "follow", signal: AbortSignal.timeout(18000) }
  );
  if (!check.ok) throw new Error(`Pollinations ${check.status}`);
  return imageUrl;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ STEP 2C: Picsum — Emergency fallback (always works)
// ─────────────────────────────────────────────────────────────────────────────

function getPicsumFallback(taxonomy: string): string {
  const seeds: Record<string, number> = {
    "Software / Tech": 1074, "Food & Beverage": 292, "Health & Beauty": 433,
    "Fashion / Apparel": 64, "Real Estate": 1029, "Automotive": 815,
    "Financial Services": 534, "Other": 237,
  };
  return `https://picsum.photos/seed/${seeds[taxonomy] ?? 999}/1024/1024`;
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      productName, taxonomy = "Other", tone = "Professional",
      platform = "Instagram", storyContext = "", imageContext = "", content = "",
      primaryColor, secondaryColor,
    } = body;

    if (!productName?.trim()) {
      return NextResponse.json({ error: "Product Name is required." }, { status: 400 });
    }

    // Step 1: Build premium prompt
    const refinedPrompt = await buildImagePrompt({
      productName, taxonomy, tone, platform, storyContext, imageContext, content,
      primaryColor, secondaryColor,
    });

    // Step 2: Try providers in cascade order
    let imageUrl: string;
    let engine: string;
    let usedFallback = false;

    try {
      imageUrl = await generateWithStabilityAI(refinedPrompt);
      engine = "Stability AI · Core";
      console.log("[poster] ✅ Stability AI success");
    } catch (stabErr) {
      console.warn("[poster] ⚠ Stability AI failed:", (stabErr as Error).message, "→ trying Pollinations");
      try {
        imageUrl = await generateWithPollinations(refinedPrompt);
        engine = "Pollinations · FLUX CDN";
        usedFallback = true;
        console.log("[poster] ✅ Pollinations success");
      } catch (pollErr) {
        console.warn("[poster] ⚠ Pollinations failed:", (pollErr as Error).message, "→ using Picsum");
        imageUrl = getPicsumFallback(taxonomy);
        engine = "Picsum Photos (Emergency)";
        usedFallback = true;
      }
    }

    return NextResponse.json({ url: imageUrl, revisedPrompt: refinedPrompt, engine, usedFallback });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[poster] 💥", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
