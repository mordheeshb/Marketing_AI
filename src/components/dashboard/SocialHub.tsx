"use client";

import React, { useEffect, useRef } from "react";
import {
  RefreshCw,
  Wifi,
  WifiOff,
  TrendingUp,
  Users,
  Eye,
  Zap,
  ArrowUpRight,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { PLATFORMS } from "@/constants/platforms";
import { useSocialSync } from "@/hooks/useSocialSync";

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prevValue = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const start = prevValue.current;
    const end = value;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * eased);
      el.textContent = current.toLocaleString();
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
    prevValue.current = value;
  }, [value, duration]);

  return <span ref={ref}>0</span>;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SocialHub() {
  const {
    platforms,
    isSyncingAll,
    checkAllStatus,
    syncAll,
    connectPlatform,
    disconnectPlatform,
    handleOAuthMessage,
    getConnectedCount,
    getTotalFollowers,
    getTotalReach,
  } = useSocialSync();

  const popupRef = useRef<Window | null>(null);

  // ── Initialize on mount ──
  useEffect(() => {
    checkAllStatus();
  }, [checkAllStatus]);

  // ── Listen for OAuth popup messages ──
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      handleOAuthMessage(event);
      if (event.data?.type === "OAUTH_SUCCESS") {
        toast.success("NODE LINK ESTABLISHED");
      } else if (event.data?.type === "OAUTH_ERROR") {
        toast.error("HANDSHAKE TERMINATED");
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [handleOAuthMessage]);

  const handleConnect = async (id: string) => {
    const result = await connectPlatform(id);
    if (result.needsConfig) {
      toast.error("Platform requires manual API key configuration. Visit Settings → Connections.");
      return;
    }
    if (result.url) {
      popupRef.current = window.open(result.url, "sidaz_oauth", "width=600,height=800");
    }
  };

  const connectedCount = getConnectedCount();
  const totalFollowers = getTotalFollowers();
  const totalReach = getTotalReach();

  return (
    <div className="space-y-8">
      {/* ── Header Row ── */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-white tracking-tight uppercase">
            Social Command Center
          </h2>
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">
            {connectedCount} / {PLATFORMS.length} Nodes Active
          </p>
        </div>
        <button
          onClick={() => { syncAll(); toast.success("MATRIX SYNC INITIATED"); }}
          disabled={isSyncingAll || connectedCount === 0}
          className="flex items-center gap-3 h-12 px-6 bg-white/[0.03] border border-white/10 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-white/[0.06] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAll ? "animate-spin" : ""}`} />
          Sync Matrix
        </button>
      </div>

      {/* ── Aggregate Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Total Reach",
            value: totalReach,
            icon: Eye,
            color: "#00FFCD",
            bg: "bg-[#00FFCD]/5",
            border: "border-[#00FFCD]/10",
          },
          {
            label: "Total Followers",
            value: totalFollowers,
            icon: Users,
            color: "#3366FF",
            bg: "bg-[#3366FF]/5",
            border: "border-[#3366FF]/10",
          },
          {
            label: "Active Channels",
            value: connectedCount,
            icon: Zap,
            color: "#FFB800",
            bg: "bg-[#FFB800]/5",
            border: "border-[#FFB800]/10",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`${stat.bg} ${stat.border} border rounded-[32px] p-8 flex items-center gap-6 transition-all hover:scale-[1.02]`}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: `${stat.color}10`, border: `1px solid ${stat.color}20` }}
            >
              <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">
                {stat.label}
              </p>
              <p className="text-3xl font-black text-white tracking-tight">
                <AnimatedNumber value={stat.value} />
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Platform Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PLATFORMS.map((platform) => {
          const state = platforms[platform.id] ?? {
            connected: false,
            syncing: false,
            metrics: null,
            error: null,
          };

          return (
            <div
              key={platform.id}
              className={`group relative rounded-[32px] bg-[#0d111d] border transition-all duration-500 overflow-hidden ${
                state.connected
                  ? "border-white/[0.08] hover:border-white/[0.15]"
                  : "border-white/[0.03] hover:border-white/[0.08]"
              }`}
            >
              {/* Glow effect for connected */}
              {state.connected && (
                <div
                  className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity"
                  style={{
                    background: `radial-gradient(ellipse at top, ${platform.color}, transparent 70%)`,
                  }}
                />
              )}

              <div className="relative p-8 space-y-6">
                {/* Top: Logo + Status */}
                <div className="flex items-start justify-between">
                  <div
                    className={`w-14 h-14 rounded-[20px] bg-white/[0.02] border border-white/[0.05] flex items-center justify-center transition-all duration-500 ${platform.glow}`}
                    style={{ color: platform.color }}
                  >
                    <platform.logo />
                  </div>

                  {state.connected ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">
                        Live
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.02] border border-white/[0.05] rounded-full">
                      <WifiOff className="w-2.5 h-2.5 text-white/10" />
                      <span className="text-[8px] font-black text-white/10 uppercase tracking-widest">
                        Offline
                      </span>
                    </div>
                  )}
                </div>

                {/* Name + Metrics */}
                <div>
                  <h4 className="text-sm font-black text-white tracking-tight uppercase">
                    {platform.name}
                  </h4>

                  {state.syncing ? (
                    <div className="flex items-center gap-2 mt-3">
                      <Loader2 className="w-3 h-3 text-white/20 animate-spin" />
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">
                        Synchronizing...
                      </span>
                    </div>
                  ) : state.metrics ? (
                    <div className="mt-3 flex items-center gap-4">
                      <div>
                        <p className="text-lg font-black text-white">
                          {state.metrics.followers.toLocaleString()}
                        </p>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">
                          Followers
                        </p>
                      </div>
                      <div className="w-px h-8 bg-white/[0.05]" />
                      <div>
                        <p className="text-lg font-black text-white">
                          {state.metrics.recentReach.toLocaleString()}
                        </p>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">
                          Reach
                        </p>
                      </div>
                      {state.metrics.isSimulated && (
                        <>
                          <div className="w-px h-8 bg-white/[0.05]" />
                          <span className="text-[7px] font-black text-amber-500/60 uppercase tracking-widest px-2 py-1 bg-amber-500/5 border border-amber-500/10 rounded-lg">
                            Preview
                          </span>
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="text-[9px] font-black text-white/10 uppercase tracking-widest mt-3">
                      Handshake Pending
                    </p>
                  )}
                </div>

                {/* Action */}
                <div className="pt-2">
                  {state.connected ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => disconnectPlatform(platform.id).then(() => toast.success("NODE UNLINKED"))}
                        className="flex-1 h-10 bg-red-500/5 border border-red-500/10 text-red-400/60 text-[8px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all"
                      >
                        Disconnect
                      </button>
                      <button
                        onClick={() => useSocialSync.getState().syncPlatform(platform.id)}
                        disabled={state.syncing}
                        className="w-10 h-10 bg-white/[0.03] border border-white/[0.05] rounded-xl flex items-center justify-center text-white/20 hover:text-white/60 hover:bg-white/[0.06] transition-all disabled:opacity-30"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${state.syncing ? "animate-spin" : ""}`} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleConnect(platform.id)}
                      className="w-full h-10 bg-white/[0.04] border border-white/[0.08] text-white/40 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-white/[0.08] hover:text-white hover:border-white/[0.15] transition-all flex items-center justify-center gap-2"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Connect
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
