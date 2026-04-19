"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import { useSession, signOut } from "next-auth/react";
import { PLATFORMS } from "@/constants/platforms";

// ─── Shared UI Components ───

function SettingsSection({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="industrial-card p-10 space-y-8 bg-[#0f172a]/40 backdrop-blur-xl border-slate-800/60 relative overflow-visible">
      <div className="absolute -top-6 -right-6 w-32 h-32 bg-[#6366f1]/5 blur-[60px] pointer-events-none" />
      <div className="space-y-1 pb-6 border-b border-slate-800 relative z-10">
        <h3 className="text-xs font-black text-[#6366f1] uppercase tracking-[0.3em]">{title}</h3>
        <p className="text-xl font-black text-white uppercase tracking-tighter">{sub}</p>
      </div>
      <div className="space-y-6 pt-2 relative z-10">{children}</div>
    </div>
  );
}

function InputGroup({ label, id, type = "text", placeholder, defaultValue = "" }: {
  label: string; id: string; type?: string; placeholder: string; defaultValue?: string;
}) {
  return (
    <div className="space-y-2.5">
      <label htmlFor={id} className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">{label}</label>
      <input id={id} type={type} defaultValue={defaultValue} placeholder={placeholder} className="input-field" />
    </div>
  );
}

// ─── Main Component ───

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);

  const tabs = [
    { id: "profile", label: "Identity" },
    { id: "accounts", label: "Connections" },
    { id: "security", label: "Protocol" },
  ];

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Operational parameters updated.");
    }, 1000);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10 space-y-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-slate-800/60 relative">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tighter m-0 uppercase">System Calibration</h1>
          <p className="text-sm text-slate-500 font-medium uppercase tracking-[0.2em]">Configure identity nodes and security protocols.</p>
        </div>
        <div className="flex items-center gap-1 bg-[#0f172a]/80 p-1 rounded-xl border border-slate-800/60 backdrop-blur-md">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-8 h-10 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg ${
                activeTab === tab.id ? "bg-[#6366f1] text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]" : "text-slate-500 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Dynamic Forms */}
        <div className="lg:col-span-8 space-y-8">
          
          {activeTab === "profile" && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2">
              <SettingsSection title="Profile Node" sub="Personal Identity">
                 <div className="flex items-center gap-8 pb-4">
                    <div className="w-20 h-20 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-white text-3xl font-black shadow-inner">
                      {(session?.user?.name?.[0] || "A").toUpperCase()}
                    </div>
                    <div className="space-y-1">
                       <h4 className="text-xl font-black text-white tracking-tighter uppercase">{session?.user?.name || "Operative"}</h4>
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">{session?.user?.email || "No Email Linked"}</p>
                       <button className="text-[10px] font-black text-white uppercase tracking-widest mt-4 border-b border-slate-800/60 pb-1 hover:border-[#6366f1] hover:text-[#6366f1] transition-all">Update Credentials</button>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Core ID" id="sid" placeholder="SID-2024-X" defaultValue={session?.user?.name || ""} />
                    <InputGroup label="Network Email" id="email" type="email" placeholder="admin@sidaz.ai" defaultValue={session?.user?.email || ""} />
                 </div>
                 <div className="space-y-3">
                    <span className="section-label">Operational Bio</span>
                    <textarea rows={4} className="input-field min-h-[140px] py-4 leading-relaxed resize-none" placeholder="Define the core purpose of this account..." />
                 </div>
              </SettingsSection>

              <SettingsSection title="Branded Content" sub="Visual Signature">
                 <div className="space-y-6">
                    <div className="flex items-center justify-between p-6 bg-slate-900/40 border border-slate-800 rounded-xl group transition-all hover:border-[#6366f1]/30">
                       <div className="space-y-1">
                          <p className="text-sm font-black text-white uppercase tracking-tight">Automatic Branding</p>
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Apply logo to all generated visual assets</p>
                       </div>
                       <div className="w-12 h-6 bg-[#6366f1] rounded-full relative cursor-pointer shadow-[0_0_10px_rgba(99,102,241,0.4)]">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-all" />
                       </div>
                    </div>
                    <InputGroup label="Brand Primary Color" id="bcolor" placeholder="#F2545B" />
                 </div>
              </SettingsSection>
            </div>
          )}

          {activeTab === "accounts" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-2">
               {PLATFORMS.map(p => (
                 <div key={p.id} className="industrial-card p-10 flex flex-col justify-between gap-10 group">
                   <div className="flex items-center justify-between">
                      <div className="w-16 h-16 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center transition-all group-hover:border-[#6366f1]/50 group-hover:bg-[#6366f1]/5 shadow-inner" style={{ color: p.color }}>
                         <p.logo className="w-8 h-8" />
                      </div>
                      <div className="flex flex-col items-end gap-2 text-right">
                         <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">State</span>
                         <div className="badge border-slate-800 text-slate-500">Offline</div>
                      </div>
                   </div>
                   
                   <div className="space-y-2">
                      <h4 className="text-lg font-black text-white uppercase tracking-tighter">{p.name}</h4>
                      <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest">Handshake Pending</p>
                   </div>

                   <button className="btn-secondary w-full h-12 text-[10px] font-black uppercase tracking-widest">
                      Initialize Handshake
                   </button>
                 </div>
               ))}
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2">
              <SettingsSection title="Vulnerability" sub="Handshake Encryption">
                 <InputGroup label="Current Passkey" id="cpw" type="password" placeholder="••••••••••••" />
                 <InputGroup label="New Security Sequence" id="npw" type="password" placeholder="••••••••••••" />
                 <button onClick={handleSave} className="btn-primary w-full h-14 text-[11px] uppercase font-black tracking-widest">
                    Commit Critical Updates
                 </button>
              </SettingsSection>
            </div>
          )}

          <div className="pt-8 flex justify-end gap-4 border-t border-slate-800/40">
             <button className="btn-ghost h-12 px-8 text-[11px] font-black uppercase tracking-widest">Reset Phase</button>
             <button onClick={handleSave} className="btn-primary h-12 px-10 text-[11px] font-black uppercase tracking-widest">
                {isSaving ? "Synchronizing..." : "Apply Changes"}
             </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-8">
           <div className="industrial-card bg-[#6366f1] border-none text-white space-y-8 shadow-[0_0_50px_rgba(99,102,241,0.2)]">
              <div className="space-y-3">
                 <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em]">Session Security</span>
                 <h4 className="text-2xl font-black uppercase tracking-tighter leading-none">Protocol Encryption</h4>
              </div>
              <p className="text-xs text-white/80 leading-relaxed font-bold uppercase tracking-tight">
                 All synchronization flows are handled via isolated 512-bit encrypted containers at the network edge. Verified by Sidaz-M Core.
              </p>
              <div className="pt-8 border-t border-white/10 flex items-center justify-between">
                 <span className="text-[9px] font-black uppercase tracking-widest text-white/50">Status: Operational</span>
                 <div className="w-2 h-2 bg-white rounded-full animate-pulse shadow-[0_0_8px_white]" />
              </div>
           </div>

           <div className="industrial-card space-y-8 bg-slate-950/40 border-slate-900">
              <span className="section-label !text-red-500/80">Danger Zone</span>
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">Permanently disconnect all active node sequences and erase identity archives. Action is irreversible.</p>
              <button className="w-full h-12 border border-slate-800/60 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:border-red-500/50 hover:text-red-400 transition-all rounded-lg">
                 Purge Account
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}



