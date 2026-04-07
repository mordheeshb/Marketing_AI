import { NextRequest, NextResponse } from "next/server";

// Allow long-running image synthesis (Pollinations can take up to 30s)
export const maxDuration = 60;

// ─── Configuration ────────────────────────────────────────────────────────────

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

// ─── Step 1: Craft a smart visual prompt via Gemini ──────────────────────────

async function buildImagePrompt(params: {
  productName: string;
  taxonomy: string;
  tone: string;
  platform: string;
  storyContext?: string;
  content?: string;
}): Promise<string> {
  const { productName, taxonomy, tone, platform, storyContext, content } = params;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_API_KEY}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a world-class High-End Creative Director. Your goal is to craft a visually spectacular image generation prompt.
            
            PRODUCT: ${productName}
            CATEGORY: ${taxonomy}
            PLATFORM: ${platform}
            TONE: ${tone}
            ${storyContext ? `STORY CONTEXT: "${storyContext}"` : ""}
            ${content ? `AD COPY: "${content}"` : ""}
            
            Visual Rules:
            1. Make "${productName}" the focal point (hero shot).
            2. High-fidelity textures: metallic sheen, soft fabric, glass reflections, or organic details.
            3. Masterful lighting: Cinematic side-lighting, rim light, ambient occlusion, 8K resolution.
            4. Aesthetic: Premium minimalist studio OR atmospheric natural environment based on "${tone}".
            5. NEVER include text, UI elements, labels, or watermarks.
            6. Output ONLY the visual description string.`
          }]
        }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 300 }
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    }
  } catch (_) {
    // fall through to default prompt
  }

  // Smart fallback prompt that Pollinations handles beautifully
  return `Ultra-realistic professional marketing poster for ${productName}, ${taxonomy} product, ${tone} aesthetic, golden hour cinematic lighting, premium studio photography, 8K resolution, clean minimalist background, award-winning composition`;
}

// ─── Step 2: Generate image via Pollinations.ai ───────────────────────────────
// Free, no API key needed, always online, returns real image URLs

function buildPollinationsUrl(prompt: string, seed?: number): string {
  const encoded = encodeURIComponent(prompt);
  const s = seed ?? Math.floor(Math.random() * 999999);
  return `https://image.pollinations.ai/prompt/${encoded}?width=1024&height=1024&seed=${s}&model=flux&nologo=true&enhance=true`;
}

async function generateWithPollinations(prompt: string): Promise<string> {
  const imageUrl = buildPollinationsUrl(prompt);

  // Fetch actual image bytes server-side so the client gets a guaranteed, ready base64 URL
  // Pollinations generates images on-demand — the first request triggers synthesis,
  // subsequent requests serve the cached result. We wait until it's fully ready.
  const res = await fetch(imageUrl, {
    headers: { "Accept": "image/*" },
  });

  if (!res.ok) {
    throw new Error(`Pollinations returned ${res.status}: ${res.statusText}`);
  }

  const contentType = res.headers.get("content-type") || "image/jpeg";
  const arrayBuffer = await res.arrayBuffer();
  const b64 = Buffer.from(arrayBuffer).toString("base64");

  if (!b64 || b64.length < 100) {
    throw new Error("Pollinations returned an empty image.");
  }

  return `data:${contentType};base64,${b64}`;
}

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productName, taxonomy, tone, platform, storyContext, content } = body;

    if (!productName?.trim()) {
      return NextResponse.json(
        { error: "Subject / Product Name is required for image synthesis." },
        { status: 400 }
      );
    }

    // 1. Build a premium visual prompt via Gemini 2.0 Flash
    const refinedPrompt = await buildImagePrompt({
      productName,
      taxonomy: taxonomy || "Premium Product",
      tone: tone || "Professional",
      platform: platform || "Instagram",
      storyContext,
      content,
    });

    // 2. Render via high-fidelity Pollinations engine (Flux model)
    const imageUrl = await generateWithPollinations(refinedPrompt);

    return NextResponse.json({
      url: imageUrl,
      revisedPrompt: refinedPrompt,
      engine: "Pollinations FLUX-Vision",
    });

  } catch (err: any) {
    const message = err.message || "Unknown error.";
    console.error("[poster-gen] Error:", message);
    return NextResponse.json(
      { error: `Synthesis Node Failure: ${message}. Check configuration and retry.` },
      { status: 500 }
    );
  }
}
