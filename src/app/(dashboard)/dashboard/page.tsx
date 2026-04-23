"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PLATFORMS } from "@/constants/platforms";
import SocialHub from "@/components/dashboard/SocialHub";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MetricData {
  followers: number;
  recentLikes: number;
  recentReach: number;
  posts: number;
  username: string;
  syncedAt?: string;
  isSimulated?: boolean;
}

// ─── Dashboard Component ──────────────────────────────────────────────────────

export default function Dashboard() {
  const [aggregatedStats, setAggregatedStats] = useState({
    views: "0",
    engagement: "0%",
    posts: "0",
    growth: "0%",
  });
  const [platformData, setPlatformData] = useState<Record<string, MetricData>>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchAllMetrics = useCallback(async () => {
    setIsLoading(true);
    let totalFollowers = 0;
    let totalReach = 0;
    let totalPosts = 0;
    let totalLikes = 0;
    const details: Record<string, MetricData> = {};

    await Promise.all(PLATFORMS.map(async (p: { id: string }) => {
      try {
        const res = await fetch("/api/social/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platform: p.id })
        });
        const data = await res.json();
        if (res.ok) {
          totalFollowers += data.followers || 0;
          totalReach += data.recentReach || 0;
          totalPosts += data.posts || 0;
          totalLikes += data.recentLikes || 0;
          details[p.id] = data;
        }
      } catch (err) {
        console.error(`Failed to sync ${p.id}`, err);
      }
    }));

    const engagement = totalFollowers > 0 
      ? ((totalLikes / totalFollowers) * 100).toFixed(1) 
      : "0.0";

    setAggregatedStats({
      views: totalReach > 1000 ? `${(totalReach / 1000).toFixed(1)}k` : totalReach.toString(),
      engagement: `${engagement}%`,
      posts: totalPosts.toString(),
      growth: totalFollowers > 0 ? "+4.2%" : "0.0%",
    });
    setPlatformData(details);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchAllMetrics();
  }, [fetchAllMetrics]);

  const isAnyLive = Object.values(platformData).some(d => d.syncedAt && !d.isSimulated);

  const stats = [
    { label: "Aggregate Reach", value: aggregatedStats.views, trend: "+12.5%", status: isAnyLive ? "Verified" : "Sync Pending" },
    { label: "Engagement Hub", value: aggregatedStats.engagement, trend: "+3.2%", status: isAnyLive ? "Verified" : "Sync Pending" },
    { label: "Active Deployments", value: aggregatedStats.posts, trend: "+18.1%", status: isAnyLive ? "Verified" : "Sync Pending" },
    { label: "Network Growth", value: aggregatedStats.growth, trend: "+4.2%", status: isAnyLive ? "Verified" : "Sync Pending" },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10 space-y-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-[#1f1f1f] relative">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white m-0 uppercase tracking-tighter">Operational Console</h1>
          <p className="text-sm text-[#555555] font-medium uppercase tracking-[0.2em]">System Status: Optimization Phase Active</p>
        </div>
        <div className="flex items-center gap-4">
           <button onClick={fetchAllMetrics} className="btn-secondary h-11 px-6 text-[10px] font-black uppercase tracking-widest">
             Refresh Sequence
           </button>
           <Link href="/create">
            <button className="btn-primary h-11 px-8 text-[10px] font-black uppercase tracking-widest">
              Initialize Synthesis
            </button>
          </Link>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="industrial-card p-8 space-y-8 group transition-all">
            <div className="flex items-center justify-between">
              <span className="section-label !mb-0">{stat.label}</span>
              <span className={`badge ${
                stat.status === "Verified" ? "bg-[#DFFF00] text-[#050505] border-[#DFFF00]" : "text-[#555555] border-[#2e2e2e]"
              }`}>
                {stat.status}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className={`text-4xl font-black text-white tracking-tighter ${isLoading ? "animate-pulse opacity-20" : ""}`}>
                {stat.value}
              </span>
              <span className="text-xs font-bold text-[#555555]">{stat.trend}</span>
            </div>
            <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
               <div className="h-full bg-[#DFFF00] rounded-full shadow-[0_0_10px_rgba(223,255,0,0.4)]" style={{ width: '64%' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Social Hub Section */}
      <div className="py-2">
        <SocialHub />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Node Connectivity Table */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white">Active Connections</h2>
            <Link href="/settings" className="text-[10px] font-black uppercase tracking-widest text-[#555555] hover:text-white transition-colors border-b border-[#2e2e2e] pb-1">Configure nodes</Link>
          </div>
          
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl overflow-hidden divide-y divide-[#1f1f1f] shadow-2xl shadow-black/50">
            {Object.entries(platformData).map(([id, data]) => (
              <div key={id} className="flex items-center justify-between p-6 group hover:bg-[#DFFF00]/5 transition-colors">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-[#121212] border border-[#1f1f1f] rounded-lg flex items-center justify-center text-xs font-black text-[#555555] uppercase group-hover:border-[#DFFF00]/30 transition-colors">
                    {id.substring(0, 3)}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-tight">{id} Protocol</h4>
                    <p className="text-[10px] text-[#555555] font-bold uppercase tracking-widest mt-1">{data.username || "Connection offline"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-12">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-black text-white leading-none tracking-tight">{data.followers.toLocaleString()}</p>
                    <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-1.5">Followers</p>
                  </div>
                  <div className={`badge ${
                    (data.syncedAt && !data.isSimulated) ? "bg-[#DFFF00] text-[#050505] border-[#DFFF00]" : "text-[#333333] border-[#1a1a1a]"
                  }`}>
                    {(data.syncedAt && !data.isSimulated) ? "Verified" : "Offline"}
                  </div>
                </div>
              </div>
            ))}
            {Object.keys(platformData).length === 0 && (
              <div className="py-24 text-center">
                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#2e2e2e]">No active nodes detected in current sequence.</p>
              </div>
            )}
          </div>

        </div>

        {/* Insight Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white px-1">Tactical Analysis</h2>
            <div className="industrial-card min-h-[480px] flex flex-col justify-between group">
              <div className="space-y-2">
                <span className="section-label !mb-0">Neural Projection</span>
                <h4 className="text-xl font-black text-white uppercase tracking-tighter">Growth Map (30D)</h4>
              </div>
              
              <div className="flex-1 flex items-end justify-between gap-2.5 pt-16">
                {[40, 70, 45, 90, 65, 80, 50, 95, 75, 85, 60, 100].map((h, i) => (
                  <div key={i} className="flex-1 group/bar relative">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[9px] font-black px-2 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-all scale-90 group-hover/bar:scale-100 whitespace-nowrap">{h}%</div>
                    <div 
                      className="w-full bg-[#1a1a1a] group-hover/bar:bg-[#DFFF00] rounded-t-sm transition-all shadow-[0_0_15px_rgba(223,255,0,0)] group-hover/bar:shadow-[0_0_15px_rgba(223,255,0,0.3)]" 
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>

              <div className="pt-8 border-t border-[#1f1f1f] flex items-center justify-between">
                <span className="text-[9px] font-black text-[#555555] uppercase tracking-widest">Confidence: 98.4%</span>
                <div className="flex gap-1">
                   <div className="w-1 h-1 bg-[#1f1f1f] rounded-full" />
                   <div className="w-1 h-1 bg-[#1f1f1f] rounded-full" />
                   <div className="w-1 h-1 bg-[#DFFF00] rounded-full" />
                </div>
              </div>
            </div>
        </div>

      </div>
    </div>
  );
}

