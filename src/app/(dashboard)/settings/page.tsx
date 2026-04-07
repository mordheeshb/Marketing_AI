"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  User, Puzzle, Link as LinkIcon, Bell, Shield,
  RefreshCw, X, AlertTriangle, ShieldCheck, ArrowRight,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { PLATFORMS } from "@/constants/platforms";


// ─── Types ───

interface SocialMetrics {
  username: string; followers: number; syncedAt: string; displayName: string;
}

interface PlatformState {
  connected: boolean; syncing: boolean; metrics: SocialMetrics | null;
}

type AllPlatformState = Record<string, PlatformState>;

// ─── Config Modal ───

function ConfigModal({
  platform, onClose, onProceed,
}: {
  platform: (typeof PLATFORMS)[number]; onClose: () => void; onProceed: (clientId: string, clientSecret: string) => void;
}) {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-2xl p-4 animate-in fade-in duration-500">
      <div className="bg-[#111827] w-full max-w-sm rounded-[40px] p-12 space-y-8 shadow-[0_40px_100px_rgba(0,0,0,0.5)] border border-white/[0.05]">
        <div className="flex flex-col items-center text-center gap-6">
          <div className="w-20 h-20 rounded-[24px] bg-white/[0.02] border border-white/5 flex items-center justify-center" style={{ color: platform.color }}>
            <platform.logo />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-white tracking-tight">Configure {platform.name}</h3>
            <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">Network Identification Key</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-white/10 uppercase tracking-widest pl-2">Client ID</label>
            <input
              className="w-full bg-white/[0.01] border border-white/[0.05] rounded-2xl h-14 px-6 text-sm text-white focus:border-white/20 outline-none transition-colors"
              placeholder="Portal ID..."
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black text-white/10 uppercase tracking-widest pl-2">Client Secret</label>
            <input
              type="password"
              className="w-full bg-white/[0.01] border border-white/[0.05] rounded-2xl h-14 px-6 text-sm text-white focus:border-white/20 outline-none transition-colors font-mono"
              placeholder="••••••••••••••••"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={() => onProceed(clientId.trim(), clientSecret.trim())}
          disabled={!clientId || !clientSecret}
          className="w-full h-14 bg-[#3366FF] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl hover:bg-[#4d79ff] transition-all disabled:opacity-10 shadow-[0_15px_40px_rgba(51,102,255,0.2)]"
        >
          Initialize Link
        </button>

        <button onClick={onClose} className="w-full text-[9px] font-black text-white/10 uppercase tracking-[0.3em] hover:text-white transition-colors">Abort</button>
      </div>
    </div>
  );
}

// ─── Main Component ───

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("accounts");
  const [platformStates, setPlatformStates] = useState<AllPlatformState>({});
  const [configModalPlatform, setConfigModalPlatform] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);

  const syncPlatform = useCallback(async (id: string) => {
    setPlatformStates(prev => ({ ...prev, [id]: { ...prev[id], syncing: true } }));
    try {
      const res = await fetch("/api/social/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ platform: id }) });
      const data = await res.json();
      setPlatformStates(prev => ({ ...prev, [id]: { ...prev[id], syncing: false, metrics: data } }));
    } catch {
      setPlatformStates(prev => ({ ...prev, [id]: { ...prev[id], syncing: false } }));
    }
  }, []);

  const checkAllStatus = useCallback(async () => {
    const results: AllPlatformState = {};
    await Promise.all(PLATFORMS.map(async (p) => {
      try {
        const res = await fetch(`/api/auth/${p.id}/status`);
        const data = await res.json();
        results[p.id] = { connected: data.connected === true, syncing: false, metrics: null };
      } catch {
        results[p.id] = { connected: false, syncing: false, metrics: null };
      }
    }));
    setPlatformStates(results);
    Object.entries(results).forEach(([id, state]) => { if (state.connected) syncPlatform(id); });
  }, [syncPlatform]);

  useEffect(() => { checkAllStatus(); }, [checkAllStatus]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.data?.type === "OAUTH_SUCCESS") {
        const id = event.data.platform;
        setPlatformStates(prev => ({ ...prev, [id]: { ...prev[id], connected: true, syncing: false } }));
        syncPlatform(id);
        toast.success(`NODE LINK ESTABLISHED`);
      } else if (event.data?.type === "OAUTH_ERROR") {
        toast.error(`HANDSHAKE TERMINATED`);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [syncPlatform]);

  const handleConnect = useCallback(async (id: string, credentials?: { clientId: string; clientSecret: string }) => {
    try {
      const res = await fetch(`/api/auth/${id}/authorize`, {
        method: credentials ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: credentials ? JSON.stringify(credentials) : undefined
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 503) setConfigModalPlatform(id);
        else toast.error("CREDENTIAL ERROR");
        return;
      }
      const popup = window.open(data.url, "sidaz_oauth", "width=600,height=800");
      popupRef.current = popup;
      setConfigModalPlatform(null);
    } catch {
      toast.error("CONNECTION CRITICAL");
    }
  }, []);

  const handleDisconnect = async (id: string) => {
    await fetch(`/api/auth/${id}/status`, { method: "DELETE" });
    setPlatformStates(prev => ({ ...prev, [id]: { connected: false, syncing: false, metrics: null } }));
    toast.success("NODE UNLINKED");
  };

  const connectedCount = Object.values(platformStates).filter(s => s.connected).length;

  return (
    <div className="min-h-screen bg-[#080b18] text-white p-6 md:p-12 space-y-20 animate-in fade-in duration-1000">
      
      {/* Header — matching Indigo style */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/[0.05] pb-12">
        <div className="space-y-4">
          <h1 className="text-6xl md:text-7xl font-black tracking-tighter leading-none">
            Settings <span className="text-white/10">/ Indigo</span>
          </h1>
          <p className="text-white/30 text-sm font-bold uppercase tracking-[0.4em] max-w-2xl">
            Configure enterprise marketing clusters and autonomous AI node deployment.
          </p>
        </div>
        <div className="flex items-center gap-4 mt-8 md:mt-0">
           <button className="h-12 px-8 bg-[#3366FF] text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-[0_20px_40px_rgba(51,102,255,0.2)] hover:bg-[#4d79ff] transition-all">
             Audit Reports
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-20">
        
        {/* Navigation */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/10 mb-8 px-6">Navigation</p>
          {[
            { id: "profile", label: "Identity", icon: User },
            { id: "accounts", label: "Connections", icon: LinkIcon, badge: connectedCount > 0 ? connectedCount : undefined },
            { id: "ai", label: "Model Engine", icon: ShieldCheck },
            { id: "addons", label: "Add-ons", icon: Puzzle },
            { id: "security", label: "Encryption", icon: Shield },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-8 py-5 rounded-[24px] font-black text-[10px] uppercase tracking-[0.35em] transition-all duration-500 ${
                activeTab === item.id ? "bg-[#3366FF] text-white shadow-[0_25px_60px_rgba(51,102,255,0.3)]" : "text-white/20 hover:text-white hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-6">
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </div>
              {item.badge !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === item.id ? "bg-black/20 text-white" : "bg-white/5 text-white/20"}`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Dynamic Nodes Grid */}
        <div className="lg:col-span-3 space-y-12">
          {activeTab === "ai" && (
            <div className="space-y-12 animate-in slide-in-from-right-10 duration-700">
               <div className="border-b border-white/5 pb-8">
                  <h2 className="text-3xl font-black text-white tracking-tight uppercase">Intelligence Engine</h2>
                  <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mt-4">NVIDIA NIM — Model Configuration</p>
               </div>

               {/* ── Text Generation Key ── */}
               <div className="max-w-2xl premium-card p-12 space-y-10 border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-[24px] bg-[#76b900]/10 border border-[#76b900]/20 flex items-center justify-center">
                      <ShieldCheck className="w-8 h-8 text-[#76b900]" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">Text Generation Node</h3>
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mt-1">NVIDIA · LLaMA 3.1 70B Instruct</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[9px] font-black text-[#76b900] uppercase tracking-[0.3em] pl-2">NVIDIA Text API Key</label>
                      <input
                        type="password"
                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl h-16 px-6 text-sm text-white font-mono placeholder:text-white/10 focus:border-[#76b900]/40 outline-none transition-all"
                        placeholder="nvapi-••••••••••••••••••••••••••••••••"
                        id="nvidia-text-key-input"
                      />
                      <p className="text-[9px] text-white/20 font-medium leading-relaxed pl-2">
                        Used for caption, script generation &amp; AI prompt engineering. Stored locally in your browser only.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const input = document.getElementById("nvidia-text-key-input") as HTMLInputElement;
                        if (input.value.trim()) {
                          document.cookie = `nvidia_text_key=${input.value.trim()}; path=/; max-age=${60*60*24*30}; samesite=lax`;
                          toast.success("TEXT NODE RECONFIGURED");
                          input.value = "";
                        } else {
                          toast.error("Please enter a valid nvapi- key.");
                        }
                      }}
                      className="h-14 px-10 bg-[#76b900] text-black text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl shadow-[0_20px_40px_rgba(118,185,0,0.2)] hover:bg-[#8dd600] transition-all"
                    >
                      Activate Text Node
                    </button>
                  </div>
               </div>

               {/* ── Image Generation Key ── */}
               <div className="max-w-2xl premium-card p-12 space-y-10 border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
                  <div className="flex items-center gap-6">
                    <div>
                      <h3 className="text-xl font-black text-white">Image Generation Node</h3>
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mt-1">Google Gemini · Pollinations FLUX</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[9px] font-black text-[#76b900] uppercase tracking-[0.3em] pl-2">System Status</label>
                      <div className="w-full bg-[#76b900]/5 border border-[#76b900]/20 rounded-2xl p-6">
                         <p className="text-[10px] text-[#76b900] font-black uppercase tracking-widest mb-1">AUTONOMOUS MODE ACTIVE</p>
                         <p className="text-[11px] text-white/50 leading-relaxed font-medium">
                           The image node is running on a distributed cluster using a dedicated Google key. No manual key entry is required for this synthesis layer.
                         </p>
                      </div>
                    </div>
                    <button
                      disabled
                      className="h-14 px-10 bg-white/5 text-white/20 text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl border border-white/5 cursor-not-allowed"
                    >
                      Node Locked
                    </button>
                  </div>
               </div>
            </div>
          )}

          {activeTab === "accounts" && (
            <div className="space-y-12 animate-in slide-in-from-bottom-10 duration-1000">
              
              <div className="flex items-end justify-between border-b border-white/5 pb-8 mb-8">
                <div>
                  <h2 className="text-3xl font-black text-white tracking-tight uppercase">Connected Properties</h2>
                  <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mt-4">Linked Clusters: {connectedCount} / {PLATFORMS.length}</p>
                </div>
                {connectedCount > 0 && (
                  <button
                    onClick={() => PLATFORMS.forEach(p => platformStates[p.id]?.connected && syncPlatform(p.id))}
                    className="flex items-center gap-3 h-12 px-6 bg-white/[0.02] border border-white/10 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-white/5 transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Synchronize Matrix
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {PLATFORMS.map((platform) => {
                  const s = platformStates[platform.id] ?? { connected: false, syncing: false, metrics: null };
                  return (
                    <div 
                      key={platform.id} 
                      className={`group relative h-72 rounded-[48px] bg-[#111625] border border-white/[0.03] p-10 flex flex-col justify-between transition-all duration-700 hover:border-white/10 active:scale-95 ${s.connected ? "border-[#3366FF]/20" : ""}`}
                    >
                      {/* Logo with Brand Glow on Hover */}
                      <div className="flex items-start justify-between">
                        <div 
                          className={`w-20 h-20 rounded-[32px] bg-[#0d111d] border border-white/[0.05] flex items-center justify-center transition-all duration-700 group-hover:scale-110 ${platform.glow}`}
                          style={{ color: platform.color }}
                        >
                          <platform.logo />
                        </div>
                        {s.connected ? (
                           <div className="flex flex-col items-end gap-1">
                             <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black uppercase tracking-widest rounded-full">
                               <div className="w-1 h-1 bg-emerald-400 rounded-full animate-pulse" /> Node Live
                             </div>
                             {s.metrics && <span className="text-[10px] font-black text-white/20 mt-2 uppercase tracking-widest">{s.metrics.username}</span>}
                           </div>
                        ) : (
                           <span className="text-[9px] font-black uppercase text-white/10 tracking-[0.3em] mt-3">Offline Cluster</span>
                        )}
                      </div>

                      <div className="flex items-end justify-between">
                        <div>
                          <h4 className="text-xl font-black text-white tracking-tight uppercase leading-none">{platform.name}</h4>
                          <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em] mt-3">{s.metrics ? `${s.metrics.followers?.toLocaleString()} Followers Linked` : "Handshake Pending"}</p>
                        </div>
                        
                        <div className="flex gap-2">
                          {s.connected ? (
                             <button
                               onClick={() => handleDisconnect(platform.id)}
                               className="w-12 h-12 bg-red-500/5 border border-red-500/20 text-red-500/40 rounded-2xl flex items-center justify-center hover:bg-red-500/10 hover:text-red-500 transition-all"
                             >
                               <X className="w-5 h-5" />
                             </button>
                          ) : (
                            <button
                              onClick={() => handleConnect(platform.id)}
                              className="h-14 px-10 bg-[#3366FF] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-[24px] shadow-[0_15px_40px_rgba(51,102,255,0.2)] hover:bg-[#4d79ff] transition-all hover:translate-y-[-4px]"
                            >
                              Initialize
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Secure Node Info */}
              <div className="p-12 bg-[#111625] border border-white/[0.03] rounded-[56px] flex flex-col md:flex-row items-center gap-12">
                <div className="w-24 h-24 rounded-[36px] bg-[#3366FF]/5 border border-[#3366FF]/10 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-10 h-10 text-[#3366FF]/40" />
                </div>
                <div className="space-y-4 text-center md:text-left">
                  <p className="text-sm font-black uppercase tracking-[0.5em] text-[#3366FF]">Indigo Trust Protocol v4</p>
                  <p className="text-[14px] text-white/20 leading-loose font-medium max-w-2xl">
                    Social network nodes are proxied via isolated 256-bit encrypted containers. Handshakes occur on the edge, ensuring zero persistence of private keys on core intelligence servers.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {configModalPlatform && (
        <ConfigModal
          platform={PLATFORMS.find(p => p.id === configModalPlatform)!}
          onClose={() => setConfigModalPlatform(null)}
          onProceed={(cid, csc) => handleConnect(configModalPlatform, { clientId: cid, clientSecret: csc })}
        />
      )}
    </div>
  );
}
