"use client";

import React from 'react';
import { useIntelligenceStore } from '@/lib/intelligence-store';
import { motion } from 'framer-motion';
import { 
  Target, 
  TrendingUp, 
  MessageSquare, 
  Zap, 
  CheckCircle2,
  Activity
} from 'lucide-react';

export default function BrandResonanceReport() {
  const { dna } = useIntelligenceStore();

  if (!dna) {
    return (
      <div className="industrial-card p-12 text-center space-y-4">
        <Activity className="w-12 h-12 text-slate-700 mx-auto animate-pulse" />
        <h3 className="text-xl font-black text-white uppercase tracking-tighter">Tactical Data Unavailable</h3>
        <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">
          The Resonance Matrix requires calibration. Link your social node in the 
          <span className="text-indigo-400 font-bold ml-1">Create Node</span> step to synchronize brand patterns.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-1000">
      <div className="flex items-center justify-between px-2">
        <div className="space-y-1">
          <span className="section-label">Strategic Profile</span>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Resonance Matrix</h2>
        </div>
        <div className="flex items-center gap-2 group">
          <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
          <span className="text-[10px] font-black text-white uppercase tracking-widest opacity-60">Verified Identity</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Visual Strategy */}
        <div className="industrial-card p-8 space-y-8 group border-indigo-500/10">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 group-hover:scale-110 transition-transform">
               <TrendingUp className="w-5 h-5 text-indigo-400" />
             </div>
             <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Visual DNA</span>
          </div>
          <div className="space-y-4">
            {dna.topPerformingPatterns.map((pattern: string, i: number) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <p className="text-sm font-bold text-slate-300 leading-snug">{pattern}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hook Intelligence */}
        <div className="industrial-card p-8 space-y-8 group border-amber-500/10">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 group-hover:scale-110 transition-transform">
               <Zap className="w-5 h-5 text-amber-400" />
             </div>
             <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Pattern Interrupts</span>
          </div>
          <div className="space-y-6">
            {dna.hookStyles.map((hook: any, i: number) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-white uppercase tracking-tighter">{hook.type}</span>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded ${
                    hook.performance === 'High' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                  }`}>
                    {hook.performance}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{hook.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Audience Resonance */}
        <div className="industrial-card p-8 space-y-8 group border-blue-500/10">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20 group-hover:scale-110 transition-transform">
               <MessageSquare className="w-5 h-5 text-blue-400" />
             </div>
             <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Sentiment Vector</span>
          </div>
          <div className="space-y-10">
            <div className="space-y-3">
              <div className="flex justify-between text-[11px] font-black uppercase tracking-widest">
                <span className="text-slate-500">User Affiliation</span>
                <span className="text-white">{dna.audienceSentiment.positive}%</span>
              </div>
              <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${dna.audienceSentiment.positive}%` }}
                  className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                />
              </div>
            </div>
            <div className="space-y-4">
              <span className="text-[9px] uppercase font-black text-slate-600 tracking-[0.2em]">Dominant Themes</span>
              <div className="flex flex-wrap gap-2">
                {dna.audienceSentiment.keyThemes.map((theme: string, i: number) => (
                  <span key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-md text-[10px] font-black text-white uppercase tracking-widest">
                    {theme}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content Pillars - Full Width */}
        <div className="industrial-card p-10 lg:col-span-3">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-4 max-w-md">
                 <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-[#6366f1]" />
                    <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Niche Alignment</span>
                 </div>
                 <h4 className="text-xl font-bold text-white uppercase tracking-tighter">Content Pillars</h4>
                 <p className="text-sm text-slate-500 font-medium">Verified domains where your brand exhibits maximum neural resonance and engagement surge.</p>
              </div>
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                 {dna.contentPillars.map((pillar: string, i: number) => (
                   <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between group hover:border-[#6366f1]/40 transition-all">
                      <span className="text-sm font-bold text-white uppercase tracking-tight">{pillar}</span>
                      <CheckCircle2 className="w-4 h-4 text-indigo-500 opacity-40 group-hover:opacity-100 transition-opacity" />
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
