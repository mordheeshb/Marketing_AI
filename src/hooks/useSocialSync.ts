import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SocialMetrics {
  username: string;
  displayName: string;
  followers: number;
  following: number;
  posts: number;
  recentLikes: number;
  recentReach: number;
  lastPost: string;
  syncedAt?: string;
  isSimulated?: boolean;
}

export interface PlatformConnection {
  connected: boolean;
  syncing: boolean;
  metrics: SocialMetrics | null;
  error: string | null;
  lastChecked: number | null;
}

interface SocialSyncState {
  platforms: Record<string, PlatformConnection>;
  isSyncingAll: boolean;

  // Actions
  checkAllStatus: () => Promise<void>;
  syncPlatform: (id: string) => Promise<void>;
  syncAll: () => Promise<void>;
  connectPlatform: (id: string, credentials?: { clientId: string; clientSecret: string }) => Promise<{ url?: string; needsConfig?: boolean }>;
  disconnectPlatform: (id: string) => Promise<void>;
  handleOAuthMessage: (event: MessageEvent) => void;
  getConnectedCount: () => number;
  getTotalFollowers: () => number;
  getTotalReach: () => number;
}

// ─── Default platform state ───────────────────────────────────────────────────

const defaultPlatform: PlatformConnection = {
  connected: false,
  syncing: false,
  metrics: null,
  error: null,
  lastChecked: null,
};

// ─────────────────────────────────────────────────────────────────────────────
// ✦ ZUSTAND STORE — Social Sync Engine
// ─────────────────────────────────────────────────────────────────────────────

export const useSocialSync = create<SocialSyncState>()((set, get) => ({
  platforms: {},
  isSyncingAll: false,

  // ── Check connection status for all platforms ──────────────────────────────
  checkAllStatus: async () => {
    const platformIds = ["instagram", "twitter", "linkedin", "facebook", "tiktok", "youtube"];
    const results: Record<string, PlatformConnection> = {};

    await Promise.all(
      platformIds.map(async (id) => {
        try {
          const res = await fetch(`/api/social/${id}/status`);
          const data = await res.json();
          results[id] = {
            connected: data.connected === true,
            syncing: false,
            metrics: null,
            error: null,
            lastChecked: Date.now(),
          };
        } catch {
          results[id] = { ...defaultPlatform, lastChecked: Date.now() };
        }
      })
    );

    set({ platforms: results });

    // Auto-sync connected platforms
    const connected = Object.entries(results).filter(([, s]) => s.connected);
    for (const [id] of connected) {
      get().syncPlatform(id);
    }
  },

  // ── Sync a single platform's metrics ──────────────────────────────────────
  syncPlatform: async (id: string) => {
    set((state) => ({
      platforms: {
        ...state.platforms,
        [id]: { ...state.platforms[id], syncing: true, error: null },
      },
    }));

    try {
      const res = await fetch("/api/social/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: id }),
      });
      const data = await res.json();

      set((state) => ({
        platforms: {
          ...state.platforms,
          [id]: {
            ...state.platforms[id],
            syncing: false,
            metrics: {
              username: data.username,
              displayName: data.displayName,
              followers: data.followers ?? 0,
              following: data.following ?? 0,
              posts: data.posts ?? 0,
              recentLikes: data.recentLikes ?? 0,
              recentReach: data.recentReach ?? 0,
              lastPost: data.lastPost ?? "N/A",
              syncedAt: data.syncedAt,
              isSimulated: data.isSimulated ?? true,
            },
            error: data.error ?? null,
            lastChecked: Date.now(),
          },
        },
      }));
    } catch (err: any) {
      set((state) => ({
        platforms: {
          ...state.platforms,
          [id]: {
            ...state.platforms[id],
            syncing: false,
            error: err.message ?? "Sync failed",
          },
        },
      }));
    }
  },

  // ── Sync all connected platforms ──────────────────────────────────────────
  syncAll: async () => {
    set({ isSyncingAll: true });
    const { platforms } = get();
    const connected = Object.entries(platforms).filter(([, s]) => s.connected);
    await Promise.all(connected.map(([id]) => get().syncPlatform(id)));
    set({ isSyncingAll: false });
  },

  // ── Initiate OAuth connection ─────────────────────────────────────────────
  connectPlatform: async (id, credentials) => {
    try {
      const res = await fetch(`/api/social/${id}/authorize`, {
        method: credentials ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: credentials ? JSON.stringify(credentials) : undefined,
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 503) return { needsConfig: true };
        throw new Error(data.error ?? "Authorization failed");
      }

      return { url: data.url };
    } catch {
      return {};
    }
  },

  // ── Disconnect a platform ─────────────────────────────────────────────────
  disconnectPlatform: async (id: string) => {
    await fetch(`/api/social/${id}/status`, { method: "DELETE" });
    set((state) => ({
      platforms: {
        ...state.platforms,
        [id]: { ...defaultPlatform, lastChecked: Date.now() },
      },
    }));
  },

  // ── Handle OAuth popup result ─────────────────────────────────────────────
  handleOAuthMessage: (event: MessageEvent) => {
    if (event.data?.type === "OAUTH_SUCCESS") {
      const id = event.data.platform;
      set((state) => ({
        platforms: {
          ...state.platforms,
          [id]: { ...state.platforms[id], connected: true, syncing: false },
        },
      }));
      get().syncPlatform(id);
    }
  },

  // ── Computed getters ──────────────────────────────────────────────────────
  getConnectedCount: () => {
    return Object.values(get().platforms).filter((p) => p.connected).length;
  },

  getTotalFollowers: () => {
    return Object.values(get().platforms).reduce(
      (sum, p) => sum + (p.metrics?.followers ?? 0),
      0
    );
  },

  getTotalReach: () => {
    return Object.values(get().platforms).reduce(
      (sum, p) => sum + (p.metrics?.recentReach ?? 0),
      0
    );
  },
}));
