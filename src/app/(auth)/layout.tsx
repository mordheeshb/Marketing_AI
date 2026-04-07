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
    <div className="min-h-screen flex flex-col bg-[#030712] text-white">

      {/* ── Page Body ── */}
      <div className="flex flex-1 min-h-screen">

        {/* LEFT: Form Panel */}
        <div className="w-full lg:w-[45%] flex items-center justify-center px-6 py-16 bg-[#030712] relative overflow-hidden">
          {/* Subtle glow background */}
          <div className="absolute top-1/4 -left-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-1/4 -right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />

          <div className="w-full max-w-[400px] relative z-10">
            {/* Back button */}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-white/20 hover:text-white transition-all mb-10 group"
            >
              <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" strokeWidth="2.5" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Go Back
            </Link>

            {children}
          </div>
        </div>

        {/* RIGHT: Visual Content Panel */}
        <div className="hidden lg:flex flex-1 relative overflow-hidden flex-col justify-between p-16 border-l border-white/5 bg-[#030712]">
          {/* Grid background */}
          <div 
             className="absolute inset-0 opacity-[0.03]"
             style={{
               backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
               backgroundSize: "60px 60px",
             }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-indigo-600/10 pointer-events-none" />

          {/* Heading content */}
          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5">
               <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Enterprise Ready</span>
            </div>
            <h2 className="text-5xl font-black text-white leading-tight tracking-tight">
              Command your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 italic">digital presence.</span>
            </h2>
            <p className="text-lg text-white/40 max-w-md font-medium leading-relaxed">
              Experience the power of real-time intelligence from linked social nodes. Build, measure, and scale with SIDAZ-M.
            </p>
          </div>

          {/* Marketing AI Visual - Perfected Illustration */}
          <div className="relative z-10 w-full max-w-2xl mx-auto group">
            {/* Outer glow */}
            <div className="absolute -inset-4 bg-blue-600/20 rounded-3xl blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            
            <div className="relative bg-[#09090B]/40 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(37,99,235,0.2)] overflow-hidden">
               {/* Image Container */}
               <div className="relative aspect-[16/10] overflow-hidden">
                  <img 
                    src="/images/marketing-ai.png" 
                    alt="SIDAZ-M Marketing AI Dashboard"
                    className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000 opacity-90 group-hover:opacity-100"
                  />
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-transparent opacity-60" />
               </div>

               {/* Floating elements overlay */}
               <div className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 backdrop-blur-md border border-white/10">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/60">AI Intelligence Active</span>
               </div>

               <div className="absolute bottom-6 right-6 p-4 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 max-w-[200px]">
                  <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-1">Growth Forecast</p>
                  <p className="text-lg font-black text-white">+248.4% <span className="text-xs text-green-400">↑</span></p>
               </div>
            </div>
          </div>

          {/* Footer content */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/5 pt-8 text-white/20">
             <p className="text-[10px] font-black uppercase tracking-widest leading-none">© 2026 SIDAZ-M Systems Corporation</p>
             <div className="flex items-center gap-6">
                <Shield className="w-4 h-4 opacity-50" />
                <Globe className="w-4 h-4 opacity-50" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
