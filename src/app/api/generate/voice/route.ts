import { NextRequest, NextResponse } from "next/server";

// ─── ✦ SIDAZ VOICE SYNTHESIS ENGINE — ElevenLabs v2 ─────────────────────────
//
// Pipeline:
//   1. Clean and format script for optimal TTS output
//   2. ElevenLabs eleven_multilingual_v2 → emotionally expressive voice
//   3. Returns base64 audio/mpeg data URL for inline playback
//
// ─────────────────────────────────────────────────────────────────────────────

export const maxDuration = 60;
export const runtime = "nodejs";

function safeEnv(key: string): string {
  return (process.env[key] ?? "").replace(/\0/g, "").replace(/^\uFEFF/, "").trim();
}

// ─── Available Voices ─────────────────────────────────────────────────────────
// These are ElevenLabs pre-made voices — no cloning required

export const ELEVENLABS_VOICES: Record<string, { id: string; description: string }> = {
  Rachel:  { id: "21m00Tcm4TlvDq8ikWAM", description: "Female · American · Calm & Professional" },
  Domi:    { id: "AZnzlk1XvdvUeBnXmlld", description: "Female · American · Strong & Confident" },
  Bella:   { id: "EXAVITQu4vr4xnSDxMaL", description: "Female · American · Soft & Warm" },
  Antoni:  { id: "ErXwobaYiN019PkySvjV", description: "Male · American · Warm & Friendly" },
  Elli:    { id: "MF3mGyEYCl7XYWbV9V6O", description: "Female · American · Young & Energetic" },
  Adam:    { id: "pNInz6obpgDQGcFmaJgB", description: "Male · American · Deep & Authoritative" },
  Sam:     { id: "yoZ06aMxZJJ28mfd3POQ", description: "Male · American · Tough & Raspy" },
  Thomas:  { id: "GBv7mTt0atIp3Br8iCZE", description: "Male · American · Calm & Steady" },
};

// ─── Tone → Voice + Settings Mapping ─────────────────────────────────────────

function getVoiceConfig(tone: string, voiceName: string): {
  voiceId: string;
  stability: number;
  similarityBoost: number;
  style: number;
  speakerBoost: boolean;
} {
  const voice = ELEVENLABS_VOICES[voiceName] ?? ELEVENLABS_VOICES.Rachel;

  const toneSettings: Record<string, { stability: number; similarityBoost: number; style: number }> = {
    Professional: { stability: 0.75, similarityBoost: 0.85, style: 0.10 },
    Urgent:       { stability: 0.45, similarityBoost: 0.90, style: 0.60 }, // Fast, intense
    Friendly:     { stability: 0.60, similarityBoost: 0.80, style: 0.35 }, // Warm, natural
    Witty:        { stability: 0.50, similarityBoost: 0.75, style: 0.50 }, // Playful
  };

  const settings = toneSettings[tone] ?? toneSettings.Professional;

  return {
    voiceId: voice.id,
    speakerBoost: true,
    ...settings,
  };
}

// ─── Clean Script for TTS ─────────────────────────────────────────────────────
// Removes markdown, hashtags, and non-vocal characters

function cleanScriptForTTS(script: string): string {
  return script
    .replace(/#{1,6}\s/g, "")         // Remove markdown headers
    .replace(/\*\*/g, "")             // Remove bold
    .replace(/\*/g, "")               // Remove italic
    .replace(/#\w+/g, "")            // Remove hashtags
    .replace(/\[.*?\]/g, "")         // Remove inline labels like [VOICEOVER]:
    .replace(/\(.*?\)/g, "")         // Remove stage directions in parens
    .replace(/---/g, "")             // Remove dividers
    .replace(/Scene \d+:/gi, "")     // Remove scene headers
    .replace(/\n{3,}/g, "\n\n")      // Collapse multiple newlines
    .replace(/Visual Cue:.*\n?/gi, "") // Remove visual cue lines
    .replace(/Camera:.*\n?/gi, "")
    .trim()
    .slice(0, 2500); // ElevenLabs max ~2500 chars for reliable output
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      text,           // The script/caption to speak
      tone    = "Professional",
      voice   = "Rachel",  // Voice name from ELEVENLABS_VOICES
      language = "auto",   // For future voice selection based on language
    } = body;

    if (!text?.trim()) {
      return NextResponse.json({ error: "No text provided for voice synthesis." }, { status: 400 });
    }

    const ELEVENLABS_API_KEY = (safeEnv("ELEVENLABS_API_KEY") || "").trim();
    if (!ELEVENLABS_API_KEY) {
      return NextResponse.json({ error: "ELEVENLABS_API_KEY not configured." }, { status: 500 });
    }

    const config = getVoiceConfig(tone, voice);
    const cleanedText = cleanScriptForTTS(text);

    console.log(`[voice] 🎙️ Synthesizing ${cleanedText.length} chars with ${voice} (${config.voiceId})`);

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${config.voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
      },
      body: JSON.stringify({
        text: cleanedText,
        model_id: "eleven_multilingual_v2", // Supports 29 languages natively
        voice_settings: {
          stability:        config.stability,
          similarity_boost: config.similarityBoost,
          style:            config.style,
          use_speaker_boost: config.speakerBoost,
        },
      }),
      signal: AbortSignal.timeout(55000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      console.error(`[voice] ElevenLabs Error ${res.status}:`, errText);
      // Return 200 with error field so frontend can toast it without crashing the route
      return NextResponse.json({ error: `ElevenLabs ${res.status}: ${errText.slice(0, 150)}` }, { status: 400 });
    }

    // Convert audio bytes to base64 data URL for inline playback
    const audioBuffer = await res.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    const audioDataUrl = `data:audio/mpeg;base64,${base64Audio}`;

    console.log(`[voice] ✅ Audio generated: ${Math.round(audioBuffer.byteLength / 1024)}KB`);

    return NextResponse.json({
      audioUrl: audioDataUrl,
      durationEstimate: `~${Math.round(cleanedText.split(" ").length / 150)} min`, // ~150 WPM
      voice,
      model: "eleven_multilingual_v2",
      characters: cleanedText.length,
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Voice synthesis failed";
    console.error("[voice] 💥", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// ─── GET: Return available voices list ───────────────────────────────────────

export async function GET() {
  return NextResponse.json({ voices: ELEVENLABS_VOICES });
}
