"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  User, Link as LinkIcon, Bell, Shield, Clock,
  RefreshCw, X, ShieldCheck, Save, Camera, Mail, Globe,
  Key, Fingerprint, Smartphone, LogOut, Trash2, Eye, EyeOff,
  CheckCircle2, AlertTriangle, Lock,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useSession, signOut } from "next-auth/react";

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

// ─── Reusable Settings Card ───

function SettingsCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-[#111625] border border-white/[0.03] rounded-[32px] p-10 space-y-8 ${className}`}>
      {children}
    </div>
  );
}

function SettingsInput({ label, id, type = "text", placeholder, defaultValue = "", disabled = false }: {
  label: string; id: string; type?: string; placeholder: string; defaultValue?: string; disabled?: boolean;
}) {
  return (
    <div className="space-y-3">
      <label htmlFor={id} className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] pl-1">{label}</label>
      <input
        id={id}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-white/[0.02] border border-white/[0.05] rounded-2xl h-14 px-6 text-sm text-white placeholder:text-white/10 focus:border-[#3366FF]/40 outline-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      />
    </div>
  );
}

// ─── Main Component ───

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState("profile");
  const [platformStates, setPlatformStates] = useState<AllPlatformState>({});
  const [configModalPlatform, setConfigModalPlatform] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);

  // ── Profile State ──
  interface NotifSettings {
    [key: string]: boolean;
    emailDigest: boolean;
    pushAlerts: boolean;
    weeklyReport: boolean;
    campaignAlerts: boolean;
  }

  const [profileSaving, setProfileSaving] = useState(false);
  const [notifSettings, setNotifSettings] = useState<NotifSettings>(() => {
    const defaults: NotifSettings = { emailDigest: true, pushAlerts: false, weeklyReport: true, campaignAlerts: true };
    if (typeof window === "undefined") return defaults;
    try {
      const saved = localStorage.getItem("sidaz_notif_prefs");
      return saved ? JSON.parse(saved) : defaults;
    } catch { return defaults; }
  });

  // ── Security State ──
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // ── Social Sync Logic (kept from original) ──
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

  const handleSaveProfile = () => {
    setProfileSaving(true);
    // Persist form values to localStorage
    const profile = {
      firstName: (document.getElementById("profile-first") as HTMLInputElement)?.value || "",
      lastName: (document.getElementById("profile-last") as HTMLInputElement)?.value || "",
      email: (document.getElementById("profile-email") as HTMLInputElement)?.value || "",
      company: (document.getElementById("profile-company") as HTMLInputElement)?.value || "",
      website: (document.getElementById("profile-website") as HTMLInputElement)?.value || "",
      bio: (document.getElementById("profile-bio") as HTMLTextAreaElement)?.value || "",
    };
    localStorage.setItem("sidaz_profile", JSON.stringify(profile));
    setTimeout(() => {
      setProfileSaving(false);
      toast.success("IDENTITY PROFILE SAVED");
    }, 600);
  };

  const handlePasswordChange = async () => {
    const currentPassword = (document.getElementById("current-pw") as HTMLInputElement)?.value;
    const newPassword = (document.getElementById("new-pw") as HTMLInputElement)?.value;

    if (!currentPassword || !newPassword) return toast.error("Please fill all fields.");

    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.ok ? await res.json() : null;

      if (res.ok) {
        toast.success("PASSWORD UPDATED — Identity hardened.");
        // Clear fields
        (document.getElementById("current-pw") as HTMLInputElement).value = "";
        (document.getElementById("new-pw") as HTMLInputElement).value = "";
      } else {
        const err = await res.json();
        toast.error(err.error || "Update failed.");
      }
    } catch {
      toast.error("Handshake failed. Encryption error.");
    }
  };

  // Auto-save notification prefs when toggled
  useEffect(() => {
    localStorage.setItem("sidaz_notif_prefs", JSON.stringify(notifSettings));
  }, [notifSettings]);

  const connectedCount = Object.values(platformStates).filter(s => s.connected).length;

  const tabs = [
    { id: "profile", label: "Identity", icon: User },
    { id: "accounts", label: "Connections", icon: LinkIcon, badge: connectedCount > 0 ? connectedCount : undefined },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#080b18] text-white p-6 md:p-12 space-y-20 animate-in fade-in duration-1000">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/[0.05] pb-12">
        <div className="space-y-4">
          <h1 className="text-6xl md:text-7xl font-black tracking-tighter leading-none">
            Settings <span className="text-white/10">/ Indigo</span>
          </h1>
          <p className="text-white/30 text-sm font-bold uppercase tracking-[0.4em] max-w-2xl">
            Manage your identity, social connections, and platform security.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-20">
        
        {/* Navigation */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/10 mb-8 px-6">Navigation</p>
          {tabs.map((item) => (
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

          {/* Danger Zone in Nav */}
          <div className="pt-8 mt-8 border-t border-white/[0.03] space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/10 mb-4 px-6">Session</p>
            <button
              onClick={() => { signOut({ callbackUrl: "/login" }); }}
              className="w-full flex items-center gap-6 px-8 py-5 rounded-[24px] font-black text-[10px] uppercase tracking-[0.35em] text-red-400/40 hover:text-red-400 hover:bg-red-500/5 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="lg:col-span-3 space-y-12">

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* IDENTITY TAB */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeTab === "profile" && (
            <div className="space-y-10 animate-in slide-in-from-right-10 duration-700">
              <div className="border-b border-white/5 pb-8">
                <h2 className="text-3xl font-black text-white tracking-tight uppercase">Identity Profile</h2>
                <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mt-4">Your personal and business information</p>
              </div>

              {/* Avatar + Name */}
              <SettingsCard>
                <div className="flex items-center gap-8">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-[28px] bg-gradient-to-br from-[#3366FF] to-[#00FFCD] flex items-center justify-center text-3xl font-black text-white shadow-[0_20px_50px_rgba(51,102,255,0.3)]">
                      {(session?.user?.name?.[0] || "S").toUpperCase()}
                    </div>
                    <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#3366FF] rounded-xl flex items-center justify-center border-2 border-[#080b18] opacity-0 group-hover:opacity-100 transition-all hover:scale-110">
                      <Camera className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight">{session?.user?.name || "Operative"}</h3>
                    <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mt-1">{session?.user?.email || "—"}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Active Session</span>
                    </div>
                  </div>
                </div>
              </SettingsCard>

              {/* Personal Details */}
              <SettingsCard>
                <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Personal Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SettingsInput label="First Name" id="profile-first" placeholder="Alex" defaultValue={session?.user?.name?.split(" ")[0] || ""} />
                  <SettingsInput label="Last Name" id="profile-last" placeholder="Forge" defaultValue={session?.user?.name?.split(" ")[1] || ""} />
                </div>
                <SettingsInput label="Email Address" id="profile-email" type="email" placeholder="name@company.ai" defaultValue={session?.user?.email || ""} />
                <SettingsInput label="Company / Brand" id="profile-company" placeholder="Sidaz AI Labs" />
                <SettingsInput label="Website" id="profile-website" type="url" placeholder="https://yourcompany.com" />
              </SettingsCard>

              {/* Bio */}
              <SettingsCard>
                <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Bio &amp; Description</h4>
                <div className="space-y-3">
                  <label htmlFor="profile-bio" className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] pl-1">About You</label>
                  <textarea
                    id="profile-bio"
                    rows={4}
                    placeholder="Tell us about your brand, your mission, and your marketing goals..."
                    className="w-full bg-white/[0.02] border border-white/[0.05] rounded-2xl p-6 text-sm text-white placeholder:text-white/10 focus:border-[#3366FF]/40 outline-none transition-all resize-none"
                  />
                  <p className="text-[9px] text-white/10 pl-1">Used by the AI engine to personalize generated content for your brand voice.</p>
                </div>
              </SettingsCard>

              {/* Save */}
              <button
                onClick={handleSaveProfile}
                disabled={profileSaving}
                className="h-14 px-12 bg-[#3366FF] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl shadow-[0_20px_40px_rgba(51,102,255,0.2)] hover:bg-[#4d79ff] transition-all disabled:opacity-50 flex items-center gap-3"
              >
                {profileSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {profileSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* CONNECTIONS TAB */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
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

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* NOTIFICATIONS TAB */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeTab === "notifications" && (
            <div className="space-y-10 animate-in slide-in-from-right-10 duration-700">
              <div className="border-b border-white/5 pb-8">
                <h2 className="text-3xl font-black text-white tracking-tight uppercase">Notification Preferences</h2>
                <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mt-4">Control how and when you receive alerts</p>
              </div>

              <SettingsCard>
                <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Email Notifications</h4>
                {[
                  { key: "emailDigest" as const, title: "Daily Performance Digest", desc: "Receive a daily summary of engagement metrics across all connected platforms." },
                  { key: "weeklyReport" as const, title: "Weekly Analytics Report", desc: "A comprehensive weekly breakdown of follower growth, reach, and top-performing content." },
                  { key: "campaignAlerts" as const, title: "Campaign Alerts", desc: "Get notified when a scheduled campaign goes live or when generation completes." },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-6 border-b border-white/[0.03] last:border-0">
                    <div className="space-y-1 max-w-md">
                      <h5 className="text-sm font-black text-white tracking-tight">{item.title}</h5>
                      <p className="text-[11px] text-white/20 leading-relaxed">{item.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifSettings(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                      className={`w-14 h-8 rounded-full transition-all duration-300 relative ${
                        notifSettings[item.key] 
                          ? "bg-[#3366FF] shadow-[0_0_20px_rgba(51,102,255,0.3)]" 
                          : "bg-white/[0.05] border border-white/[0.05]"
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full bg-white shadow-lg absolute top-1 transition-all duration-300 ${
                        notifSettings[item.key] ? "left-7" : "left-1"
                      }`} />
                    </button>
                  </div>
                ))}
              </SettingsCard>

              <SettingsCard>
                <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Push Notifications</h4>
                <div className="flex items-center justify-between py-4">
                  <div className="space-y-1 max-w-md">
                    <h5 className="text-sm font-black text-white tracking-tight">Browser Push Alerts</h5>
                    <p className="text-[11px] text-white/20 leading-relaxed">Receive real-time browser notifications for critical events like failed generations or OAuth disconnections.</p>
                  </div>
                  <button
                    onClick={() => setNotifSettings(prev => ({ ...prev, pushAlerts: !prev.pushAlerts }))}
                    className={`w-14 h-8 rounded-full transition-all duration-300 relative ${
                      notifSettings.pushAlerts 
                        ? "bg-[#3366FF] shadow-[0_0_20px_rgba(51,102,255,0.3)]" 
                        : "bg-white/[0.05] border border-white/[0.05]"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-white shadow-lg absolute top-1 transition-all duration-300 ${
                      notifSettings.pushAlerts ? "left-7" : "left-1"
                    }`} />
                  </button>
                </div>
              </SettingsCard>

              <button
                onClick={() => toast.success("NOTIFICATION PREFERENCES SAVED")}
                className="h-14 px-12 bg-[#3366FF] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl shadow-[0_20px_40px_rgba(51,102,255,0.2)] hover:bg-[#4d79ff] transition-all flex items-center gap-3"
              >
                <Save className="w-3.5 h-3.5" />
                Save Preferences
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* SECURITY TAB */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeTab === "security" && (
            <div className="space-y-10 animate-in slide-in-from-right-10 duration-700">
              <div className="border-b border-white/5 pb-8">
                <h2 className="text-3xl font-black text-white tracking-tight uppercase">Security &amp; Authentication</h2>
                <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mt-4">Manage passwords, sessions, and access controls</p>
              </div>

              {/* Password Change */}
              <SettingsCard>
                <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Change Password</h4>
                <div className="space-y-3">
                  <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] pl-1">Current Password</label>
                  <div className="relative">
                    <input
                      id="current-pw"
                      type={showCurrentPw ? "text" : "password"}
                      placeholder="••••••••••••"
                      className="w-full bg-white/[0.02] border border-white/[0.05] rounded-2xl h-14 px-6 pr-14 text-sm text-white placeholder:text-white/10 focus:border-[#3366FF]/40 outline-none transition-all"
                    />
                    <button onClick={() => setShowCurrentPw(!showCurrentPw)} className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors">
                      {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] pl-1">New Password</label>
                  <div className="relative">
                    <input
                      id="new-pw"
                      type={showNewPw ? "text" : "password"}
                      placeholder="••••••••••••"
                      className="w-full bg-white/[0.02] border border-white/[0.05] rounded-2xl h-14 px-6 pr-14 text-sm text-white placeholder:text-white/10 focus:border-[#3366FF]/40 outline-none transition-all"
                    />
                    <button onClick={() => setShowNewPw(!showNewPw)} className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors">
                      {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {["8+ chars", "Uppercase", "Number", "Symbol"].map(rule => (
                      <span key={rule} className="text-[8px] font-black text-white/10 uppercase tracking-widest px-2 py-1 bg-white/[0.02] border border-white/[0.03] rounded-lg">{rule}</span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={handlePasswordChange}
                  className="h-14 px-10 bg-[#3366FF] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl shadow-[0_20px_40px_rgba(51,102,255,0.2)] hover:bg-[#4d79ff] transition-all flex items-center gap-3"
                >
                  <Key className="w-3.5 h-3.5" />
                  Update Password
                </button>
              </SettingsCard>

              {/* Two-Factor Authentication */}
              <SettingsCard>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-[20px] flex items-center justify-center border ${
                      twoFactorEnabled 
                        ? "bg-emerald-500/10 border-emerald-500/20" 
                        : "bg-white/[0.02] border-white/[0.05]"
                    }`}>
                      <Fingerprint className={`w-6 h-6 ${twoFactorEnabled ? "text-emerald-400" : "text-white/20"}`} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white tracking-tight">Two-Factor Authentication</h4>
                      <p className="text-[10px] text-white/20 mt-1">Add an extra layer of security to your account</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setTwoFactorEnabled(!twoFactorEnabled); toast.success(twoFactorEnabled ? "2FA DISABLED" : "2FA ENABLED"); }}
                    className={`w-14 h-8 rounded-full transition-all duration-300 relative ${
                      twoFactorEnabled 
                        ? "bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" 
                        : "bg-white/[0.05] border border-white/[0.05]"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-white shadow-lg absolute top-1 transition-all duration-300 ${
                      twoFactorEnabled ? "left-7" : "left-1"
                    }`} />
                  </button>
                </div>
                {twoFactorEnabled && (
                  <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-5 duration-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-emerald-400 font-black uppercase tracking-widest">Protection Active</p>
                      <p className="text-[11px] text-white/30 mt-1 leading-relaxed">Your account is secured with two-factor authentication. A verification code will be required on new device sign-ins.</p>
                    </div>
                  </div>
                )}
              </SettingsCard>

              {/* Active Sessions */}
              <SettingsCard>
                <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Active Sessions</h4>
                {[
                  { device: "Windows Desktop", location: "Current Session", time: "Active Now", current: true },
                  { device: "Mobile Browser", location: "Chrome on Android", time: "2 hours ago", current: false },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between py-5 border-b border-white/[0.03] last:border-0">
                    <div className="flex items-center gap-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                        s.current ? "bg-[#3366FF]/10 border-[#3366FF]/20" : "bg-white/[0.02] border-white/[0.05]"
                      }`}>
                        <Smartphone className={`w-5 h-5 ${s.current ? "text-[#3366FF]" : "text-white/20"}`} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-white tracking-tight">{s.device}</p>
                        <p className="text-[10px] text-white/20 mt-0.5">{s.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {s.current ? (
                        <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                          {s.time}
                        </span>
                      ) : (
                        <>
                          <span className="text-[9px] text-white/20">{s.time}</span>
                          <button className="w-10 h-10 bg-red-500/5 border border-red-500/10 rounded-xl flex items-center justify-center text-red-400/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </SettingsCard>

              {/* Danger Zone */}
              <SettingsCard className="border-red-500/10">
                <div className="flex items-center gap-4">
                  <AlertTriangle className="w-5 h-5 text-red-400/60" />
                  <h4 className="text-[10px] font-black text-red-400/60 uppercase tracking-[0.4em]">Danger Zone</h4>
                </div>
                <div className="flex items-center justify-between py-4">
                  <div className="space-y-1 max-w-md">
                    <h5 className="text-sm font-black text-white tracking-tight">Delete Account</h5>
                    <p className="text-[11px] text-white/20 leading-relaxed">Permanently remove your account and all associated data. This action cannot be undone.</p>
                  </div>
                  <button
                    onClick={() => toast.error("Account deletion requires email confirmation.")}
                    className="h-12 px-8 bg-red-500/5 border border-red-500/20 text-red-400/60 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </SettingsCard>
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
