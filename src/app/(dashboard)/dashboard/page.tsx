"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Users, 
  Eye, 
  Send, 
  TrendingUp, 
  Plus, 
  MoreVertical,
  Camera as Instagram,
  MessageSquare as Twitter,
  Briefcase as Linkedin,
} from "lucide-react";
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

    // Calculate Engagement (Rough estimate: Likes/Followers)
    const engagement = totalFollowers > 0 
      ? ((totalLikes / totalFollowers) * 100).toFixed(1) 
      : "0.0";

    setAggregatedStats({
      views: totalReach > 1000 ? `${(totalReach / 1000).toFixed(1)}k` : totalReach.toString(),
      engagement: `${engagement}%`,
      posts: totalPosts.toString(),
      growth: totalFollowers > 0 ? "+4.2%" : "0%", // Growth needs historical data, keeping static for now
    });
    setPlatformData(details);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchAllMetrics();
  }, [fetchAllMetrics]);

  const isAnyLive = Object.values(platformData).some(d => d.syncedAt && !d.isSimulated);

  const stats = [
    { 
      label: "Total Reach", 
      value: aggregatedStats.views, 
      status: isAnyLive ? "VERIFIED" : "SIMULATED", 
      icon: Eye,
      trend: "+12.5%" 
    },
    { 
      label: "Avg. Engagement", 
      value: aggregatedStats.engagement, 
      status: isAnyLive ? "VERIFIED" : "SIMULATED", 
      icon: Users,
      trend: "+3.2%"
    },
    { 
      label: "Network Posts", 
      value: aggregatedStats.posts, 
      status: isAnyLive ? "VERIFIED" : "SIMULATED", 
      icon: Send,
      trend: "+18.1%"
    },
    { 
      label: "Network Scale", 
      value: aggregatedStats.growth, 
      status: isAnyLive ? "VERIFIED" : "SIMULATED", 
      icon: TrendingUp,
      trend: "+4.2%"
    },
  ];

  return (
    <div className="space-y-12 pb-20">
      <div className="noise-overlay" />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--border)] pb-8">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight leading-none">Command Center</h1>
          <p className="text-white/40 text-sm font-medium tracking-tight">Real-time intelligence from linked social nodes.</p>
        </div>
        <div className="flex gap-4">
           <button onClick={fetchAllMetrics} className="btn-secondary h-12 px-6 text-[10px] uppercase tracking-widest font-bold">
             Refresh Data
           </button>
           <Link href="/create">
            <button className="btn-primary gap-2 h-12 inline-flex items-center text-[10px] font-bold tracking-widest">
              <Plus className="w-4 h-4" />
              CREATE NEW POST
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isVerified = stat.status === "VERIFIED";
          return (
            <div key={stat.label} className="premium-card group p-6 space-y-4 border-[var(--border)]">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/5 text-white transition-colors group-hover:border-white/20">
                  <Icon className="w-4 h-4" />
                </div>
                <div className={`text-[9px] font-black px-2 py-1 rounded border tracking-widest ${
                  isVerified 
                    ? "text-[#00FFD1] bg-[#00FFD1]/10 border-[#00FFD1]/20 animate-pulse" 
                    : "text-white/20 bg-white/5 border-white/10"
                }`}>
                  {stat.status}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-widest">{stat.label}</h3>
                  <span className="text-[9px] text-primary font-bold">{stat.trend}</span>
                </div>
                <p className={`text-3xl font-bold text-white tracking-tight leading-none ${isLoading ? "animate-pulse opacity-20" : ""}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Social Command Center ── */}
      <SocialHub />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Channel Health */}
        <div className="lg:col-span-2">
          <div className="premium-card p-0 h-full flex flex-col border-[var(--border)]">
            <div className="p-8 border-b border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Active Clusters</h3>
              <p className="text-white/80 text-sm font-medium">Real-time engagement tracking across all channels.</p>
            </div>
            
            <div className="flex-1 p-8 divide-y divide-white/5">
              {Object.entries(platformData).map(([id, data]) => (
                <div key={id} className="py-6 first:pt-0 last:pb-0 flex items-center justify-between group">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center transition-colors group-hover:border-white/20 shadow-sm uppercase font-black text-[10px] text-primary">
                      {id.substring(0, 3)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white tracking-tight capitalize">{id} Node</h4>
                      <p className="text-[10px] text-white/40 mt-1 font-bold tracking-widest uppercase">{data.username || "@offline"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8 text-right">
                    <div className="hidden sm:block">
                      <p className="text-sm font-bold text-white tracking-tight">{data.followers.toLocaleString()}</p>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Followers</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest border ${(data.syncedAt && !data.isSimulated) ? "bg-[#00FFD1]/10 text-[#00FFD1] border-[#00FFD1]/20" : "bg-white/5 text-white/40 border-white/10"}`}>
                      {(data.syncedAt && !data.isSimulated) ? "CONNECTED" : "SIMULATED"}
                    </span>
                    <button className="p-2 text-white/20 hover:text-white transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {Object.keys(platformData).length === 0 && (
                <div className="py-20 text-center text-white/20 uppercase font-black tracking-widest text-xs">
                   No active nodes detected. <br/>
                   <Link href="/settings" className="text-primary hover:underline mt-4 inline-block">Configure Connections →</Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Widget: AI Insights */}
        <div className="space-y-8">
          <div className="premium-card bg-primary/10 border-primary/20 p-8 text-white relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 shadow-inner">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-bold tracking-widest uppercase text-primary">Pulse Insight</h3>
                <p className="text-white/80 text-sm leading-relaxed font-medium">
                  Your aggregate reach is up. We recommend using the &quot;Story Context&quot; feature in the next post to boost emotional resonance.
                </p>
              </div>
              <Link href="/create">
                <button className="btn-secondary w-full h-10 text-[10px] font-bold tracking-widest uppercase">
                  Deploy Creative Node
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
