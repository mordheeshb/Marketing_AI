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
    ? `BRAND VISUAL DNA: You MUST saturate the environment with ${primaryColor} and ${secondaryColor}. Use these as the PRIMARY LIGHTING SIGNATURE and ATMOSPHERIC ANCHOR. The image must feel natively born from this specific color palette.`
    : "";

  const toneStyles: Record<string, string> = {
    Professional: "structural graphic design layout, clean matte finish, centered composition, high-end editorial lighting",
    Urgent: "dramatic bold contrast, high-impact graphic elements, intense focal point, dynamic balance",
    Friendly: "soft pastel design, organic structural shapes, airy composition, natural diffused daylight",
    Witty: "pop-graphic style, bold contrasting solid colors, clever visual metaphors, minimalist flat-art",
    Minimalist: "extreme structural minimalism, massive negative space, single focus point, thin elegant lines",
    Technical: "blueprint aesthetic, clean vector-like precision, cool slate tones, measured structural grid",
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

  const defaultPrompt = `Hyper-realistic commercial hero shot of ${productName}. ${catStyle}. ${visualStyle}. 50mm lens shallow depth of field, 8K resolution, award-winning photography.`;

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
              text: `You are a legendary Swiss Graphic Designer and Creative Director. 
Your goal: Create a prompt for a HUMAN-MADE professional poster that looks like it was designed in Adobe InDesign or Canva. 

${brief}

ABSOLUTE RULES for the prompt you write:
1. LAYOUT: Use "Swiss Style Grid System." Extreme intentionality. One clear hero subject. Clear zones for potential typography.
2. BACKGROUND: Use a "Solid Color Backdrop" or a "Minimalist Studio Surface." No busy landscapes or floating particles.
3. BRAND DNA: Use ${primaryColor} and ${secondaryColor} for "Geometric Overlays," "Solid Color Blocks," or "Design Rule Lines." 
4. SHADOWS: Use a "Single Global Light Source." Authentic, sharp, physical shadows on the floor/table. No multi-directional AI glows.
5. FINISH: Use "Matte Texture," "High-grain Paper feel," or "Industrial Smooth." Avoid "Glossy," "Neon," or "Cinematic Glows."
6. NEGATIVE PROMPT: (No AI-glow, no smoke, no particles, no 3D-render look, no floating objects, no generic AI gradients, no messy clutter).
7. OUTPUT: Write ONLY the richly detailed image prompt string.`
            }]
          }],
          generationConfig: { temperature: 0.75, maxOutputTokens: 400 },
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

async function generateWithPollinations(prompt: string, model: string = "flux"): Promise<string> {
  const seed = Math.floor(Math.random() * 999999);
  const encoded = encodeURIComponent(prompt.slice(0, 400));
  const imageUrl = `https://image.pollinations.ai/prompt/${encoded}?width=1024&height=1024&seed=${seed}&model=${model}&nologo=true`;
  
  try {
    const res = await fetch(imageUrl, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`Node ${model} rejected`);
    
    // Ingest image as buffer and convert to Base64
    const buffer = await res.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const contentType = res.headers.get("content-type") || "image/jpeg";
    
    return `data:${contentType};base64,${base64}`;
  } catch (e) {
    throw new Error(`Node ${model} sync failure`);
  }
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
    } catch (stabErr) {
      try {
        imageUrl = await generateWithPollinations(refinedPrompt, "flux");
        engine = "Pollinations · FLUX";
        usedFallback = true;
      } catch (fErr) {
        try {
          imageUrl = await generateWithPollinations(refinedPrompt, "sd3");
          engine = "Pollinations · SD3 (Stable)";
          usedFallback = true;
        } catch (sdErr) {
          try {
            imageUrl = await generateWithPollinations(refinedPrompt, "turbo");
            engine = "Pollinations · Turbo (Fast)";
            usedFallback = true;
          } catch (tErr) {
            imageUrl = getPicsumFallback(taxonomy);
            engine = "Picsum Photos (Emergency)";
            usedFallback = true;
          }
        }
      }
    }

    return NextResponse.json({ url: imageUrl, revisedPrompt: refinedPrompt, engine, usedFallback });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[poster] 💥", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
