"use client";

import React, { useState, useEffect } from "react";
import { 
  Building2, 
  Users, 
  Activity, 
  DollarSign, 
  Server, 
  ArrowUpRight 
} from "lucide-react";

export default function AdminDashboardPage() {
  const [syncedCount, setSyncedCount] = useState(84092);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("sidaz_local_posts");
    if (saved) {
      const posts = JSON.parse(saved);
      setSyncedCount(84092 + posts.length);
    }
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-12 pb-20">
      {/* ... [Existing Header] */}
      {/* Core Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Global Revenue (MRR)", value: "$642,850", icon: DollarSign, trend: "+12.4%" },
          { label: "Active Enterprises", value: "1,248", icon: Building2, trend: "+4.1%" },
          { label: "System Uptime", value: "99.999%", icon: Server, trend: "Stable" },
          { label: "Total Synced Accounts", value: syncedCount.toLocaleString(), icon: Users, trend: "+18.2%" },
        ].map((stat, i) => (
          <div key={i} className="premium-card p-6 border-white/5 space-y-6">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-red-400" />
              </div>
              <span className={`text-[10px] font-bold tracking-wider ${stat.trend.includes('+') ? "text-emerald-400" : "text-white/40"}`}>
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-white/40 mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black text-white tracking-tight">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Enterprise Directory Table */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Enterprise Directory</h2>
          <button className="text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors flex items-center gap-2">
            View full logs <Activity className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="premium-card overflow-hidden border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-medium">
              <thead className="border-b border-white/5 bg-white/[0.02]">
                <tr>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Company Name</th>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Tier</th>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Operations / Mo</th>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  { company: "Vercel Corp", plan: "Enterprise", usage: "1.2M", status: "Healthy" },
                  { company: "Stripe Inc", plan: "Enterprise", usage: "3.4M", status: "Healthy" },
                  { company: "Linear App", plan: "Scale", usage: "850K", status: "Warning" },
                  { company: "Acme Logistics", plan: "Pro", usage: "12K", status: "Healthy" },
                  { company: "Nexus Gaming", plan: "Scale", usage: "420K", status: "Critical" },
                ].map((row, i) => (
                  <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white group-hover:bg-red-500 group-hover:text-white transition-colors">
                          {row.company.charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-white">{row.company}</span>
                      </div>
                    </td>
                    <td className="p-6 text-xs font-bold text-white/60 tracking-wider uppercase">{row.plan}</td>
                    <td className="p-6 text-sm text-white/80 tabular-nums">{row.usage}</td>
                    <td className="p-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${row.status === 'Healthy' ? 'bg-emerald-500' : row.status === 'Warning' ? 'bg-yellow-500' : 'bg-red-500'} ${row.status !== 'Healthy' && 'animate-pulse'}`} />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">{row.status}</span>
                        <button className="p-1 text-white/20 hover:text-white transition-colors ml-4">
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
