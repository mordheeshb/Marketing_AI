"use client";

import React, { useState } from "react";

export default function SocialHub() {
  const [syncedPlatforms, setSyncedPlatforms] = useState<Record<string, boolean>>({});

  const platforms = [
    { id: "instagram", name: "Instagram", desc: "Visual Media node", followers: "12,402", active: true },
    { id: "linkedin", name: "LinkedIn", desc: "Professional network", followers: "8,920", active: true },
    { id: "twitter", name: "Twitter / X", desc: "Real-time stream", followers: "15,100", active: false },
    { id: "tiktok", name: "TikTok", desc: "Short-form video", followers: "4,220", active: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Network Infrastructure</h3>
        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest px-3 py-1 bg-white/5 border border-white/10 rounded-md">Operational</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {platforms.map((platform) => (
          <div key={platform.id} className="industrial-card p-6 flex flex-col gap-6 group hover:-translate-y-1 transition-all !bg-black/20">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-sm font-black text-white group-hover:border-cyan-500/30 transition-colors shadow-sm">
                {platform.name.charAt(0)}
              </div>
              <div className={`px-3 py-1.5 rounded-md text-[10px] font-bold border uppercase tracking-widest ${platform.active ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.1)]" : "bg-white/5 text-gray-500 border-white/10"}`}>
                {platform.active ? "Linked" : "Offline"}
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">{platform.name}</h4>
              <p className="text-xs text-gray-400 font-medium leading-tight">{platform.desc}</p>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-bold text-gray-200">{platform.followers}</p>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Reach</p>
              </div>
              <button className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest hover:text-cyan-300 transition-colors">
                View
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
