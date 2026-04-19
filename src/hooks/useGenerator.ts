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
  campaignId: string;
  campaignName: string;
  campaigns: { id: string, name: string, status: string, createdAt: string }[];
  trendingTopics: { id: string, title: string, virality: number, suggestion: string, platform: string }[];
  selectedTrend: string;     // Trend ID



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
  setField: (field: keyof GeneratorState, value: any) => void;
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
  activeStep: number;
  setActiveStep: (step: number) => void;
  addCampaign: (name: string) => string;
  selectCampaign: (id: string) => void;
  fetchTrends: () => void;
  selectTrend: (id: string) => void;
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
  primaryColor: "#6366f1",
  secondaryColor: "#00FFCD",
  archetype: "The Visionary",
  activeStep: 1,
  campaignId: "",
  campaignName: "",
  campaigns: [
    { id: "camp-1", name: "Summer Launch 2026", status: "Active", createdAt: new Date().toISOString() },
    { id: "camp-2", name: "AI Strategy Q2", status: "Planning", createdAt: new Date().toISOString() }
  ],
  trendingTopics: [],
  selectedTrend: "",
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

      setField: (field, value) => set((state) => ({ ...state, [field]: value })),

      // ── Caption ──────────────────────────────────────────────────────────────
      startGeneration: async () => {
        const { productName, audience, platform, tone, taxonomy, storyContext, language, imageContext, brandLogo, primaryColor, secondaryColor, archetype, selectedTrend, trendingTopics } = get();
        const trend = trendingTopics.find(t => t.id === selectedTrend)?.title || "";
        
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
              archetype,
              trend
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
        const { productName, taxonomy, tone, platform, storyContext, imageContext, brandLogo, primaryColor, secondaryColor, generatedContent } = get();
        set({ isGeneratingPoster: true, posterError: null });
        try {
          const res = await fetch("/api/generate/poster", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              productName, 
              taxonomy, 
              tone, 
              platform, 
              storyContext, 
              imageContext, 
              brandLogo, 
              primaryColor, 
              secondaryColor,
              content: generatedContent?.caption || ""
            }),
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
          brandLogo, primaryColor, secondaryColor, archetype,
          selectedTrend, trendingTopics
        } = get();
        const trend = trendingTopics.find(t => t.id === selectedTrend)?.title || "";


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
              brandLogo, primaryColor, secondaryColor, archetype,
              trend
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
      setActiveStep: (step: number) => set({ activeStep: step }),
      addCampaign: (name: string) => {
        const id = `camp-${Math.floor(Math.random() * 10000)}`;
        const newCampaign = { id, name, status: "Active", createdAt: new Date().toISOString() };
        set(state => ({ 
          campaigns: [...state.campaigns, newCampaign],
          campaignId: id,
          campaignName: name
        }));
        return id;
      },
      selectCampaign: (id: string) => {
        const camp = get().campaigns.find(c => c.id === id);
        if (camp) {
          set({ campaignId: id, campaignName: camp.name });
        }
      },
      fetchTrends: () => {
        const mockTrends = [
          { id: "trend-1", title: "Minimalist Workspaces", virality: 98, suggestion: "Contrast heavy tech with clean aesthetic", platform: "Instagram" },
          { id: "trend-2", title: "AI-First Operations", virality: 94, suggestion: "Focus on efficiency over speed", platform: "LinkedIn" },
          { id: "trend-3", title: "POV: Marketing in 2026", virality: 92, suggestion: "Use first-person narrative", platform: "TikTok" },
          { id: "trend-4", title: "Sustainable Synthesis", virality: 88, suggestion: "Highlight ethical AI practices", platform: "Twitter" },
        ];
        set({ trendingTopics: mockTrends });
      },
      selectTrend: (id: string) => set({ selectedTrend: id }),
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
        activeStep: state.activeStep,
        campaignId: state.campaignId,
        campaignName: state.campaignName,
        campaigns: state.campaigns,
        selectedTrend: state.selectedTrend,
      }),


    }
  )
);
