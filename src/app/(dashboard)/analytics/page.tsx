"use client";

import React, { useState, useEffect } from "react";
import BrandResonanceReport from "@/components/analytics/BrandResonanceReport";

export default function AnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10 space-y-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-[#1f1f1f]/40 relative">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white m-0 uppercase tracking-tighter">Neural Intelligence</h1>
          <p className="text-sm text-[#555555] font-medium uppercase tracking-[0.2em]">Protocol: Real-time Engagement Vectoring</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="btn-secondary h-11 px-6 text-[10px] font-black uppercase tracking-widest">
            Export Archive
          </button>
          <button className="btn-primary h-11 px-8 text-[10px] font-black uppercase tracking-widest">
            Calibrate Nodes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Aggregate Growth", value: "142.8%", trend: "+24.3%", status: "Optimal" },
          { label: "Content Resonance", value: "92.4", trend: "+5.1%", status: "Stable" },
          { label: "Neural Impressions", value: "8.2M", trend: "+12.9%", status: "Active" },
          { label: "Conversion Flux", value: "4.82%", trend: "+1.2%", status: "Peak" },
        ].map((stat, i) => (
          <div key={i} className="industrial-card p-8 space-y-8">
            <div className="flex items-center justify-between">
              <span className="section-label !mb-0">{stat.label}</span>
              <span className="badge border-[#1f1f1f] text-[#555555]">{stat.status}</span>
            </div>
            <div className="flex items-end justify-between">
              <h3 className="text-3xl font-black text-white m-0 tracking-tighter">{stat.value}</h3>
              <span className="text-[10px] font-black text-white bg-[#DFFF00] px-2 py-0.5 rounded shadow-[0_0_10px_rgba(223,255,0,0.4)] uppercase tracking-widest">{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="industrial-card lg:col-span-8 min-h-[450px] flex flex-col group">
          <div className="flex items-center justify-between mb-12">
            <div className="space-y-2">
              <span className="section-label !mb-0">Growth Vector</span>
              <h4 className="text-xl font-black text-white uppercase tracking-tighter">Performance Matrix</h4>
            </div>
            <div className="flex gap-2">
               <div className="w-2 h-2 bg-[#DFFF00] rounded-full shadow-[0_0_8px_rgba(223,255,0,0.8)]" />
               <div className="w-2 h-2 bg-[#2e2e2e] rounded-full" />
            </div>
          </div>
          <div className="flex-1 flex items-end justify-between gap-3 pt-4">
            {[60, 40, 80, 50, 70, 90, 65, 85, 45, 95, 75, 100].map((h, i) => (
              <div key={i} className="flex-1 group/bar relative">
                <div 
                  className="w-full bg-[#1a1a1a] group-hover:bg-[#DFFF00] rounded-t-sm transition-all group-hover:shadow-[0_0_15px_rgba(223,255,0,0.3)]" 
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="industrial-card lg:col-span-4 flex flex-col group">
          <span className="section-label">Sector Efficiency</span>
          <div className="space-y-8 flex-1 pt-4">
            {[
              { label: "Content Synthesis", value: 85 },
              { label: "Asset Rendering", value: 72 },
              { label: "Network Handshake", value: 94 },
              { label: "Deployment Logic", value: 68 },
            ].map((bar, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-[#555555]">{bar.label}</span>
                  <span className="text-white">{bar.value}%</span>
                </div>
                <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                  <div className="h-full bg-[#DFFF00] rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(223,255,0,0.4)]" style={{ width: `${bar.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-8 border-t border-[#1f1f1f]/40">
             <p className="text-[10px] text-[#555555] font-bold uppercase tracking-widest leading-relaxed">System performance is within optimal operational range. No anomalies detected.</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-[#1f1f1f]/60 bg-[#DFFF00]/5">
          <span className="section-label">Historical Matrix</span>
          <h4 className="text-2xl font-black text-white uppercase tracking-tighter">Node Intelligence Archive</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#050505]/40">
                {["Identifier", "Reach", "Resonance", "Score"].map(h => (
                  <th key={h} className="px-10 py-5 text-[10px] uppercase font-black text-[#555555] tracking-[0.2em] border-b border-[#1f1f1f]/60">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1f1f]">
              {[
                { title: "Summer Expansion Alpha", reach: "12,402", resonance: "Verified", index: "0.92" },
                { title: "Neural Synthesis V1", reach: "8,210", resonance: "Optimal", index: "0.88" },
                { title: "Growth Sequence Beta", reach: "6,105", resonance: "Stable", index: "0.74" },
                { title: "Connectivity Master", reach: "4,220", resonance: "Active", index: "0.65" },
              ].map((item) => (
                <tr key={item.title} className="hover:bg-[#DFFF00]/5 transition-colors group">
                  <td className="px-10 py-6 font-bold text-slate-300 text-sm tracking-tight group-hover:text-white uppercase transition-colors">{item.title}</td>
                  <td className="px-10 py-6 text-[#555555] text-sm font-bold">{item.reach}</td>
                  <td className="px-10 py-6">
                    <span className="badge border-[#1f1f1f] text-[#555555] group-hover:border-[#DFFF00]/30 group-hover:text-white transition-all">
                      {item.resonance}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right font-black text-[#DFFF00] text-base tracking-tighter group-hover:text-white transition-colors">{item.index}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="pt-20">
        <BrandResonanceReport />
      </div>

    </div>
  );
}





