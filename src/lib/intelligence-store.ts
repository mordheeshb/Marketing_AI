import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CreatorDNA {
  contentPillars: string[];
  hookStyles: {
    type: string;
    description: string;
    performance: 'High' | 'Medium' | 'Low';
  }[];
  audienceSentiment: {
    positive: number;
    neutral: number;
    negative: number;
    keyThemes: string[];
  };
  topPerformingPatterns: string[];
  toneVoice: string;
  recommendedFrequency: string;
  lastUpdated: string;
}

export interface Script {
  id: string;
  title: string;
  idea: string;
  tone: string;
  segments: {
    type: 'hook' | 'transition' | 'value' | 'cta' | 'pattern-interrupt';
    content: string;
    visuals?: string;
    audio?: string;
    timing: string;
    energy: number; // 1-10
  }[];
  nailMoments: string[];
  createdAt: string;
}

interface IntelligenceState {
  dna: CreatorDNA | null;
  scripts: Script[];
  isSyncing: boolean;
  isGenerating: boolean;
  error: string | null;
  
  // Actions
  setDNA: (dna: CreatorDNA) => void;
  addScript: (script: Script) => void;
  setSyncing: (status: boolean) => void;
  setGenerating: (status: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useIntelligenceStore = create<IntelligenceState>()(
  persist(
    (set) => ({
      dna: null,
      scripts: [],
      isSyncing: false,
      isGenerating: false,
      error: null,

      setDNA: (dna) => set({ dna, error: null }),
      addScript: (script) => set((state) => ({ 
        scripts: [script, ...state.scripts],
        error: null 
      })),
      setSyncing: (status) => set({ isSyncing: status }),
      setGenerating: (status) => set({ isGenerating: status }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'sidaz-intelligence-store',
    }
  )
);
