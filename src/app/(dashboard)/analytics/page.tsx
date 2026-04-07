"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { 
  BarChart2, 
  TrendingUp, 
  Users, 
  Eye, 
  ArrowUpRight,
  Download,
  Calendar,
  Zap,
  Target
} from "lucide-react";

const engagementData = [
  { day: "Mon", value: 65, reach: 1200 },
  { day: "Tue", value: 45, reach: 980 },
  { day: "Wed", value: 85, reach: 2100 },
  { day: "Thu", value: 92, reach: 2400 },
  { day: "Fri", value: 78, reach: 1800 },
  { day: "Sat", value: 110, reach: 3200 },
  { day: "Sun", value: 95, reach: 2800 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[var(--border)] pb-8">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-none">Reports <span className="text-white/20">/ Indigo</span></h1>
          <p className="text-white/40 text-sm font-medium tracking-tight">Understanding your audience and post performance at a glance.</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="btn-secondary gap-3 h-12">
            <Calendar className="w-4 h-4 text-primary" />
            Select Date Range
          </button>
          <button className="btn-primary gap-3 h-12">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Hero Analytics Card */}
      <div className="premium-card bg-primary/10 border-[var(--border)] overflow-hidden relative shadow-lg">
        <div className="p-12 relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12 text-white">
          <div className="space-y-8">
            <div className="flex items-center gap-3 text-white">
              <Zap className="w-5 h-5 opacity-60" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-white/60">Total Engagement</span>
            </div>
            <div className="space-y-4">
              <div className="flex items-baseline gap-6">
                <h2 className="text-6xl font-bold tracking-tight">42,852</h2>
                <span className="flex items-center text-[#00FFD1] text-xs font-bold tracking-widest uppercase bg-[#00FFD1]/10 border border-[#00FFD1]/20 px-3 py-1 rounded-full">
                  <ArrowUpRight className="w-4 h-4 mr-1" />
                  +24.8%
                </span>
              </div>
              <p className="text-white/40 text-sm font-medium leading-relaxed max-w-xs">
                Your posts are reaching significantly more people compared to last week&apos;s average.
              </p>
            </div>
            <button className="btn-secondary border-t-white/20 w-fit">
              Detailed Insights &rarr;
            </button>
          </div>

          <div className="md:col-span-2 flex flex-col justify-end">
            {/* Simple Bar Chart */}
            <div className="h-48 flex items-end justify-between gap-6 px-4">
              {engagementData.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-4 group">
                  <div className="w-full relative flex items-end justify-center h-40">
                    <div 
                      className="w-full bg-primary/20 border border-primary/20 rounded-t-lg transition-all duration-500 group-hover:bg-primary group-hover:shadow-[0_0_20px_var(--primary)] group-hover:border-transparent" 
                      style={{ height: `${d.value}%` }} 
                    />
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white text-black text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded shadow-md transform group-hover:-translate-y-1">
                      {d.reach}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold tracking-widest text-white/40 group-hover:text-white transition-colors uppercase">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="premium-card p-8 space-y-6 lg:col-span-1">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">Where your views come from</h3>
            <p className="text-sm font-bold text-white">Discovery Channels</p>
          </div>
          <div className="space-y-6 mt-6">
            {[
              { label: "Search Engines", value: 45 },
              { label: "Direct Links", value: 32 },
              { label: "Social Recommendations", value: 15 },
              { label: "Other", value: 8 },
            ].map((source) => (
              <div key={source.label} className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-white/60">{source.label}</span>
                  <span className="text-white">{source.value}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${source.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="premium-card p-8 space-y-6 lg:col-span-2">
           <div className="space-y-1">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">Performance by channel</h3>
             <p className="text-sm font-bold text-white">Platform ROI Analysis</p>
          </div>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-white/[0.03] rounded-xl space-y-6 border border-transparent hover:border-[var(--border)] transition-colors">
              <div className="flex items-center justify-between font-bold">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-xs tracking-widest uppercase text-white font-bold">Best Performer</h4>
                  </div>
                </div>
              </div>
              <div className="pt-2 space-y-2">
                <h3 className="text-3xl font-bold tracking-tight text-white">Instagram</h3>
                <p className="text-xs text-[#00FFD1] font-bold tracking-widest uppercase">+ Top Engagement</p>
              </div>
              <button className="btn-secondary w-full">Content Analysis</button>
            </div>

            <div className="p-6 bg-white/[0.03] rounded-xl space-y-6 border border-transparent hover:border-[var(--border)] transition-colors">
              <div className="flex items-center justify-between font-bold">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-xs tracking-widest uppercase text-white font-bold">Monthly Target</h4>
                  </div>
                </div>
              </div>
              <div className="pt-2 space-y-4">
                <div className="flex items-end justify-between">
                  <h3 className="text-4xl font-bold text-white tracking-tight leading-none">82%</h3>
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest pb-1">Target Met</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all duration-1000" style={{ width: "82%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Content */}
      <div className="premium-card p-8">
        <div className="space-y-1 mb-8">
          <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">Best performing content</h3>
          <p className="text-sm font-bold text-white">Top Reach This Month</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-[10px] uppercase font-bold text-white/40 tracking-widest border-b border-[var(--border)]">
                <th className="pb-4">Campaign Title</th>
                <th className="pb-4">Total Views</th>
                <th className="pb-4">Likes</th>
                <th className="pb-4">Shares</th>
                <th className="pb-4">Effectiveness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[
                { title: "Summer Fashion 2024", reach: "12.4k", likes: "842", shares: "42", eff: "High" },
                { title: "AI in Marketing Trends", reach: "8.2k", likes: "324", shares: "91", eff: "Good" },
                { title: "Sustainable Lifestyle Tips", reach: "6.1k", likes: "241", shares: "12", eff: "Fair" },
              ].map((item) => (
                <tr key={item.title} className="hover:bg-white/[0.02] transition-colors cursor-pointer">
                  <td className="py-6">
                    <span className="text-sm font-bold text-white transition-transform inline-block">{item.title}</span>
                  </td>
                  <td className="py-6 text-white text-sm">{item.reach}</td>
                  <td className="py-6 text-white/60 text-sm">{item.likes}</td>
                  <td className="py-6 text-white/60 text-sm">{item.shares}</td>
                  <td className="py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                      item.eff === "High" ? "bg-[#00FFD1]/10 text-[#00FFD1] border-[#00FFD1]/20" : 
                      item.eff === "Good" ? "bg-white/5 text-white border-white/10" : "bg-transparent text-white/40 border-white/10"
                    }`}>
                      {item.eff}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
