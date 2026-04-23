import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TeamMember {
  email: string;
  status: "Pending" | "Active" | "Rejected";
  joinedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  team: TeamMember[];
}

export interface Campaign {
  id: string;
  projectId?: string;
  name: string;
  status: "Active" | "Paused";
  createdAt: string;
}

interface GeneratedCaption {
  caption: string;
  hashtags: string[];
  imageUrl?: string | null;
}

interface GeneratedScript {
  fullScript: string;
  scenes: string[];
  durationEstimate: string;
}

interface GeneratedPoster {
  url: string;
  revisedPrompt: string;
}

interface GeneratorState {
  // Inputs
  productName: string;
  audience: string;
  platform: string;
  tone: string;
  taxonomy: string;
  storyContext: string;

  // Caption
  isGenerating: boolean;
  generatedContent: GeneratedCaption | null;
  captionError: string | null;

  // Video Script
  isGeneratingScript: boolean;
  videoScript: GeneratedScript | null;
  scriptError: string | null;

  // Poster
  isGeneratingPoster: boolean;
  generatedPoster: GeneratedPoster | null;
  posterError: string | null;

  // Workspaces
  projects: Project[];
  activeProjectId: string | null;

  // Campaigns
  campaigns: Campaign[];

  // Actions
  setField: (field: string, value: string) => void;
  startGeneration: () => Promise<boolean>;
  generateVideoScript: () => Promise<boolean>;
  generatePoster: () => Promise<boolean>;
  addCampaign: (name: string) => void;
  addProject: (name: string, color?: string) => void;
  setActiveProject: (id: string) => void;
  inviteTeamMember: (projectId: string, email: string) => void;
  reset: () => void;
  resetScript: () => void;
  resetPoster: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useGenerator = create<GeneratorState>()(
  persist(
    (set, get) => ({
      productName: "",
      audience: "",
      platform: "Instagram",
      tone: "Professional",
      taxonomy: "Software / Tech",
      storyContext: "",

      isGenerating: false,
      generatedContent: null,
      captionError: null,

      isGeneratingScript: false,
      videoScript: null,
      scriptError: null,

      isGeneratingPoster: false,
      generatedPoster: null,
      posterError: null,

      campaigns: [],
      projects: [
        { 
          id: "core-base-v1", 
          name: "Alpha Sector Base", 
          color: "#DFFF00",
          team: [{ email: "admin@sidaz.com", status: "Active", joinedAt: new Date().toISOString() }]
        }
      ],
      activeProjectId: "core-base-v1",

      setField: (field, value) => set({ [field]: value }),

      addProject: (name: string, color: string = "#00FFCD") =>
        set((state) => {
          const newProject = { 
            id: `proj_${Date.now()}`, 
            name, 
            color,
            team: []
          };
          // Reset generator state when switching to newly created project
          return {
            ...state,
            productName: "", audience: "", storyContext: "", generatedContent: null,
            videoScript: null, generatedPoster: null, captionError: null, scriptError: null, posterError: null,
            projects: [...state.projects, newProject],
            activeProjectId: newProject.id
          };
        }),

      setActiveProject: (id: string) => 
        set((state) => ({ 
          ...state,
          // Fully isolate workspaces by resetting the creator panel inputs when switching
          productName: "", audience: "", storyContext: "", generatedContent: null,
          videoScript: null, generatedPoster: null, captionError: null, scriptError: null, posterError: null,
          activeProjectId: id 
        })),

      inviteTeamMember: (projectId: string, email: string) =>
        set((state) => ({
          projects: state.projects.map(p => 
            p.id === projectId 
              ? { 
                  ...p, 
                  team: [...(p.team || []), { email, status: "Pending", joinedAt: new Date().toISOString() }] 
                } 
              : p
          )
        })),

      addCampaign: (name: string) =>
        set((state) => ({
          campaigns: [
            ...state.campaigns,
            {
              id: `camp_${Date.now()}`,
              projectId: state.activeProjectId || undefined,
              name,
              status: "Active" as const,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      startGeneration: async () => {
        const { productName, audience, platform, tone, taxonomy, storyContext } = get();
        set({ isGenerating: true, captionError: null });
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            body: JSON.stringify({
              type: "caption",
              productName,
              audience,
              platform,
              tone,
              taxonomy,
              storyContext,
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

      generateVideoScript: async () => {
        const { productName, audience, platform, tone, taxonomy, storyContext } = get();
        set({ isGeneratingScript: true, scriptError: null });
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            body: JSON.stringify({
              type: "script",
              productName,
              audience,
              platform,
              tone,
              taxonomy,
              storyContext,
            }),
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

      generatePoster: async () => {
        const { productName, taxonomy, tone, platform, storyContext } = get();
        set({ isGeneratingPoster: true, posterError: null });
        try {
          const res = await fetch("/api/generate/poster", {
            method: "POST",
            body: JSON.stringify({
              productName,
              taxonomy,
              tone,
              platform,
              storyContext,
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

      reset: () =>
        set({
          productName: "",
          audience: "",
          platform: "Instagram",
          tone: "Professional",
          taxonomy: "Software / Tech",
          storyContext: "",
          generatedContent: null,
          captionError: null,
          videoScript: null,
          scriptError: null,
          generatedPoster: null,
          isGeneratingPoster: false,
          posterError: null,
        }),

      resetScript: () => set({ videoScript: null, scriptError: null }),
      resetPoster: () => set({ generatedPoster: null, posterError: null }),
    }),
    {
      name: "sidaz-generator-v1",
    }
  )
);
