import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ResonanceSignals {
  emotion: string;
  intent: string;
  audienceStyle: string;
}

interface GeneratedCaption {
  caption: string;
  hashtags: string[];
  imageUrl?: string | null;
  resonanceSignals?: ResonanceSignals | null;
  provider?: string;
}

interface GeneratedScript {
  fullScript: string;
  scenes: string[];
  durationEstimate: string;
  provider?: string;
}

interface GeneratedPoster {
  url: string;
  revisedPrompt: string;
  engine?: string;
  usedFallback?: boolean;
}

export interface VideoScene {
  sceneNumber: number;
  title: string;
  durationSeconds: number;
  visualPrompt: string;
  voiceover: string;
  cameraDirection: string;
  textOnScreen: string;
  emotionTrigger: string;
}

interface GeneratedVideo {
  scenes: VideoScene[];
  fullVoiceover: string;
  totalDuration: string;
  taskId: string | null;
  hasVideo: boolean;
}

interface GeneratorState {
  // ── Inputs ──────────────────────────────────────────────────────────────────
  productName: string;
  audience: string;
  platform: string;
  language: string;
  tone: string;
  taxonomy: string;
  storyContext: string;
  imageContext: string;
  brandLogo: string;         // data URL
  primaryColor: string;      // hex
  secondaryColor: string;    // hex
  archetype: string;         // Hero, Sage, Explorer, etc.

  // ── Caption ─────────────────────────────────────────────────────────────────
  isGenerating: boolean;
  generatedContent: GeneratedCaption | null;
  captionError: string | null;

  // ── Video Script (legacy text-based) ─────────────────────────────────────────
  isGeneratingScript: boolean;
  videoScript: GeneratedScript | null;
  scriptError: string | null;

  // ── Poster ──────────────────────────────────────────────────────────────────
  isGeneratingPoster: boolean;
  generatedPoster: GeneratedPoster | null;
  posterError: string | null;

  // ── Voice (ElevenLabs) ────────────────────────────────────────────────────
  isGeneratingVoice: boolean;
  voiceAudioUrl: string | null;   // base64 data URL — NOT persisted (too large)
  voiceError: string | null;
  selectedVoice: string;          // Voice name from ELEVENLABS_VOICES

  // ── Video (Runway + Scenes) ───────────────────────────────────────────────
  isGeneratingVideo: boolean;
  generatedVideo: GeneratedVideo | null;
  videoError: string | null;
  videoTaskId: string | null;
  finalVideoUrl: string | null;   // Runway output URL — NOT persisted
  videoProgress: number;          // 0-100

  // ── Activity Tracker ────────────────────────────────────────────────────────
  isAnyGenerating: () => boolean;

  // ── Actions ──────────────────────────────────────────────────────────────────
  setField: (field: string, value: string) => void;
  startGeneration: () => Promise<boolean>;
  generateVideoScript: () => Promise<boolean>;
  generatePoster: () => Promise<boolean>;
  generateVoice: (text: string) => Promise<boolean>;
  generateVideo: () => Promise<boolean>;
  pollVideoStatus: () => Promise<"pending" | "done" | "failed">;
  stopPolling: () => void;
  reset: () => void;
  resetScript: () => void;
  resetPoster: () => void;
  resetVoice: () => void;
  resetVideo: () => void;
}

// ─── Default State ────────────────────────────────────────────────────────────

const defaults = {
  productName: "",
  audience: "",
  platform: "Instagram",
  tone: "Professional",
  taxonomy: "Software / Tech",
  storyContext: "",
  language: "auto",
  imageContext: "",
  selectedVoice: "Rachel",
  brandLogo: "",
  primaryColor: "#0066FF",
  secondaryColor: "#00FFCD",
  archetype: "The Visionary",
};

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ZUSTAND STORE
// ─────────────────────────────────────────────────────────────────────────────

export const useGenerator = create<GeneratorState>()(
  persist(
    (set, get) => ({
      ...defaults,

      isGenerating: false,
      generatedContent: null,
      captionError: null,

      isGeneratingScript: false,
      videoScript: null,
      scriptError: null,

      isGeneratingPoster: false,
      generatedPoster: null,
      posterError: null,

      isGeneratingVoice: false,
      voiceAudioUrl: null,
      voiceError: null,

      isGeneratingVideo: false,
      generatedVideo: null,
      videoError: null,
      videoTaskId: null,
      finalVideoUrl: null,
      videoProgress: 0,

      isAnyGenerating: () => {
        const s = get();
        return s.isGenerating || s.isGeneratingScript || s.isGeneratingPoster || s.isGeneratingVoice || s.isGeneratingVideo;
      },

      setField: (field, value) => set({ [field]: value }),

      // ── Caption ──────────────────────────────────────────────────────────────
      startGeneration: async () => {
        const { productName, audience, platform, tone, taxonomy, storyContext, language, imageContext, brandLogo, primaryColor, secondaryColor, archetype } = get();
        set({ isGenerating: true, captionError: null });
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "caption",
              productName,
              audience,
              platform,
              tone,
              taxonomy,
              storyContext,
              language,
              imageContext,
              brandLogo,
              primaryColor,
              secondaryColor,
              archetype
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Generation failed");
          set({ generatedContent: data, isGenerating: false });
          return true;
        } catch (err: any) {
          set({ captionError: err.message, isGenerating: false });
          return false;
        }
      },

      // ── Video Script (legacy text) ────────────────────────────────────────────
      generateVideoScript: async () => {
        const { productName, audience, platform, tone, taxonomy, storyContext, language, imageContext } = get();
        set({ isGeneratingScript: true, scriptError: null });
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: "script", productName, audience, platform, tone, taxonomy, storyContext, language, imageContext }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Script generation failed");
          set({ videoScript: data, isGeneratingScript: false });
          return true;
        } catch (err: any) {
          set({ scriptError: err.message, isGeneratingScript: false });
          return false;
        }
      },

      // ── Poster ───────────────────────────────────────────────────────────────
      generatePoster: async () => {
        const { productName, taxonomy, tone, platform, storyContext, imageContext, brandLogo, primaryColor, secondaryColor } = get();
        set({ isGeneratingPoster: true, posterError: null });
        try {
          const res = await fetch("/api/generate/poster", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productName, taxonomy, tone, platform, storyContext, imageContext, brandLogo, primaryColor, secondaryColor }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Poster generation failed");
          set({ generatedPoster: data, isGeneratingPoster: false });
          return true;
        } catch (err: any) {
          set({ posterError: err.message, isGeneratingPoster: false });
          return false;
        }
      },

      // ── Voice (ElevenLabs) ────────────────────────────────────────────────────
      generateVoice: async (text: string) => {
        const { tone, selectedVoice, language } = get();
        set({ isGeneratingVoice: true, voiceError: null, voiceAudioUrl: null });
        try {
          const res = await fetch("/api/generate/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, tone, voice: selectedVoice, language }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Voice synthesis failed");
          set({ voiceAudioUrl: data.audioUrl, isGeneratingVoice: false });
          return true;
        } catch (err: any) {
          set({ voiceError: err.message, isGeneratingVoice: false });
          return false;
        }
      },

      // ── Video (Runway + Scenes) ───────────────────────────────────────────────
      generateVideo: async () => {
        const {
          productName, taxonomy, tone, platform, audience,
          storyContext, imageContext, language, generatedPoster,
          brandLogo, primaryColor, secondaryColor, archetype
        } = get();

        // Stop any previous polling
        get().stopPolling();

        set({ isGeneratingVideo: true, videoError: null, generatedVideo: null, videoTaskId: null, finalVideoUrl: null, videoProgress: 0 });
        try {
          const res = await fetch("/api/generate/video", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              productName, taxonomy, tone, platform, audience,
              storyContext, imageContext, language,
              imageUrl: generatedPoster?.url ?? "",
              brandLogo, primaryColor, secondaryColor, archetype
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Video generation failed");
          set({
            generatedVideo: data,
            videoTaskId: data.taskId ?? null,
            isGeneratingVideo: false,
          });
          return true;
        } catch (err: any) {
          set({ videoError: err.message, isGeneratingVideo: false });
          return false;
        }
      },

      // ── Poll Runway Status ─────────────────────────────────────────────────────
      pollVideoStatus: async () => {
        const { videoTaskId } = get();
        if (!videoTaskId) return "failed";
        try {
          const res = await fetch(`/api/generate/video/status/${videoTaskId}`);
          const data = await res.json();
          if (!res.ok) return "failed";
          set({ videoProgress: data.progress ?? 0 });
          if (data.status === "SUCCEEDED" && data.videoUrl) {
            set({ finalVideoUrl: data.videoUrl, videoTaskId: null });
            return "done";
          }
          if (data.status === "FAILED" || data.status === "CANCELLED") {
            set({ videoError: data.failure ?? "Video generation failed", videoTaskId: null });
            return "failed";
          }
          return "pending";
        } catch {
          return "failed";
        }
      },

      stopPolling: () => {
        set({ videoTaskId: null });
      },

      reset: () => set({
        ...defaults,
        generatedContent: null, captionError: null,
        videoScript: null, scriptError: null,
        generatedPoster: null, posterError: null,
        isGeneratingPoster: false,
        voiceAudioUrl: null, voiceError: null, isGeneratingVoice: false,
        generatedVideo: null, videoError: null, isGeneratingVideo: false,
        videoTaskId: null, finalVideoUrl: null, videoProgress: 0,
      }),

      resetScript: () => set({ videoScript: null, scriptError: null }),
      resetPoster: () => set({ generatedPoster: null, posterError: null }),
      resetVoice: () => set({ voiceAudioUrl: null, voiceError: null }),
      resetVideo: () => set({ generatedVideo: null, videoError: null, videoTaskId: null, finalVideoUrl: null, videoProgress: 0 }),
    }),
    {
      name: "sidaz-generator-v3",
      // ⚠ Exclude transient/large data from localStorage
      partialize: (state) => ({
        // Only persist user inputs, not generated outputs
        productName: state.productName,
        audience: state.audience,
        platform: state.platform,
        language: state.language,
        tone: state.tone,
        taxonomy: state.taxonomy,
        storyContext: state.storyContext,
        imageContext: state.imageContext,
        brandLogo: state.brandLogo,
        primaryColor: state.primaryColor,
        secondaryColor: state.secondaryColor,
        archetype: state.archetype,
        selectedVoice: state.selectedVoice,
      }),
    }
  )
);
