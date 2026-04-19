"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Menu, X, ChevronDown, Shield, Globe, Activity } from "lucide-react";

const NAV_LINKS = [
  { label: "Products", href: "#", hasDropdown: true },
  { label: "Solutions", href: "#", hasDropdown: true },
  { label: "Pricing", href: "/pricing" },
  { label: "Enterprise", href: "/enterprise" },
  { label: "Resources", href: "#", hasDropdown: true },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname?.includes("login");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#030712] text-white animate-in fade-in duration-700">

      <div className="flex flex-1 min-h-screen">

        {/* LEFT: Form Panel */}
        <div className="w-full lg:w-[45%] flex items-center justify-center px-6 py-16 bg-[#030712] relative overflow-hidden">
          <div className="w-full max-w-[420px] relative z-10 space-y-12">
            {/* Back button */}
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 hover:text-white transition-all group"
            >
              <div className="w-8 h-8 rounded-lg border border-zinc-900 flex items-center justify-center group-hover:border-zinc-700 transition-colors">
                <svg className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" fill="none" strokeWidth="3" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
              </div>
              Sequence Return
            </Link>

            {children}
          </div>
        </div>

        {/* RIGHT: Visual Content Panel */}
        <div className="hidden lg:flex flex-1 relative overflow-hidden flex-col justify-between p-20 border-l border-zinc-900 bg-[#09090b]">
          {/* Grid background */}
          <div 
             className="absolute inset-0 opacity-[0.02]"
             style={{
               backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
               backgroundSize: "80px 80px",
             }}
          />

          {/* Heading content */}
          <div className="relative z-10 space-y-8">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-md border border-zinc-800 bg-zinc-900/50">
               <div className="w-1.5 h-1.5 rounded-full bg-white" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Security: Protocol Alpha</span>
            </div>
            <h2 className="text-6xl font-black text-white leading-[1.05] tracking-tighter uppercase max-w-xl">
              Command your <br />
              <span className="text-zinc-600">Digital Sequence.</span>
            </h2>
            <p className="text-lg text-zinc-500 max-w-md font-medium leading-relaxed uppercase tracking-tight italic">
              Experience the power of real-time intelligence from linked social nodes. Build, measure, and scale with Sidaz-M.
            </p>
          </div>

          {/* Neural Visual Simulation */}
          <div className="relative z-10 w-full max-w-2xl group pt-12">
            <div className="bg-black border border-zinc-800 rounded-xl p-1.5 shadow-2xl overflow-hidden aspect-[16/10] flex flex-col">
               <div className="h-10 border-b border-zinc-900 flex items-center justify-between px-6 bg-zinc-950/50">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-zinc-800" />
                    <div className="w-2 h-2 rounded-full bg-zinc-800" />
                    <div className="w-2 h-2 rounded-full bg-zinc-800" />
                  </div>
                  <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Sidaz-M / Neural_Intelligence_Module</span>
               </div>
               <div className="flex-1 p-10 grid grid-cols-2 gap-10">
                  <div className="space-y-6">
                     <div className="h-1 bg-zinc-900 w-3/4" />
                     <div className="h-40 bg-zinc-900/20 border border-dashed border-zinc-800 rounded-lg flex items-center justify-center">
                        <Activity className="w-12 h-12 text-zinc-800" />
                     </div>
                     <div className="space-y-2">
                        <div className="h-2 bg-zinc-900 w-full" />
                        <div className="h-2 bg-zinc-900 w-2/3" />
                     </div>
                  </div>
                  <div className="space-y-6">
                     <div className="h-1 bg-zinc-800 w-1/2" />
                     <div className="grid grid-cols-2 gap-4">
                        <div className="h-16 bg-white rounded-lg" />
                        <div className="h-16 bg-zinc-900 rounded-lg" />
                        <div className="h-16 bg-zinc-900 rounded-lg" />
                        <div className="h-16 bg-zinc-800 rounded-lg" />
                     </div>
                     <div className="h-24 bg-zinc-900 rounded-lg" />
                  </div>
               </div>
            </div>
            {/* Absolute badge */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 p-4 px-8 rounded-lg bg-white text-black border border-white shadow-2xl">
               <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1 text-black/40">Growth Vector</p>
               <p className="text-2xl font-black tracking-tighter">+248.4% Verified</p>
            </div>
          </div>

          {/* Footer content */}
          <div className="relative z-10 flex items-center justify-between border-t border-zinc-900 pt-10">
             <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">© 2026 SIDAZ-M Systems Corporation / Global</p>
             <div className="flex items-center gap-8 text-zinc-700">
                <Shield className="w-5 h-5" />
                <Globe className="w-5 h-5" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
