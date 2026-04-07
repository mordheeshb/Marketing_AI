"use client";

import React, { useState } from "react";
import { Building2, Search, ArrowUpRight, Plus, CheckCircle, AlertTriangle, XCircle } from "lucide-react";

const companies = [
  { name: "Vercel Corp", plan: "Enterprise", users: 412, usage: "1.2M", mrr: "$12,400", status: "Healthy", joined: "Jan 2024" },
  { name: "Stripe Inc", plan: "Enterprise", users: 981, usage: "3.4M", mrr: "$28,000", status: "Healthy", joined: "Feb 2024" },
  { name: "Linear App", plan: "Scale", users: 204, usage: "850K", mrr: "$5,600", status: "Warning", joined: "Mar 2024" },
  { name: "Acme Logistics", plan: "Pro", users: 38, usage: "12K", mrr: "$1,200", status: "Healthy", joined: "Apr 2024" },
  { name: "Nexus Gaming", plan: "Scale", users: 156, usage: "420K", mrr: "$4,800", status: "Critical", joined: "May 2024" },
  { name: "Orbit Studios", plan: "Pro", users: 67, usage: "90K", mrr: "$1,800", status: "Healthy", joined: "Jun 2024" },
];

const statusConfig: Record<string, { color: string; icon: React.ElementType; pulse: boolean }> = {
  Healthy: { color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle, pulse: false },
  Warning: { color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", icon: AlertTriangle, pulse: true },
  Critical: { color: "text-red-400 bg-red-500/10 border-red-500/20", icon: XCircle, pulse: true },
};

export default function AdminCompaniesPage() {
  const [search, setSearch] = useState("");
  const filtered = companies.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.plan.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--border)] pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-red-500/10 border border-red-500/20 mb-2 mt-4">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">Admin Oversight Mode</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-none">
            Companies <span className="text-white/20">/ Directory</span>
          </h1>
          <p className="text-white/40 text-sm font-medium tracking-tight">Manage all enterprise tenants, plans, and health status.</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-[11px] font-bold uppercase tracking-widest hover:bg-red-500/20 transition-colors">
          <Plus className="w-4 h-4" /> Onboard Company
        </button>
      </div>

      {/* Search */}
      <div className="relative group max-w-lg">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-white/60 transition-colors" />
        <input
          type="text"
          placeholder="Search companies or plans..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius)] h-12 pl-12 pr-5 text-white text-sm focus:border-white/20 transition-all outline-none placeholder:text-white/20"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Companies", value: "1,248" },
          { label: "Enterprise Tier", value: "312" },
          { label: "Scale Tier", value: "546" },
          { label: "Pro Tier", value: "390" },
        ].map((s, i) => (
          <div key={i} className="premium-card p-5 border-white/5 space-y-1">
            <p className="text-[10px] uppercase font-bold tracking-widest text-white/30">{s.label}</p>
            <p className="text-2xl font-black text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="premium-card overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-medium">
            <thead className="border-b border-white/5 bg-white/[0.02]">
              <tr>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Company</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Plan</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Users</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Usage / Mo</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">MRR</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Joined</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((row, i) => {
                const sc = statusConfig[row.status];
                const Icon = sc.icon;
                return (
                  <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white group-hover:bg-red-500 group-hover:border-red-500 transition-colors">
                          {row.name.charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-white">{row.name}</span>
                      </div>
                    </td>
                    <td className="p-6 text-xs font-bold text-white/60 tracking-wider uppercase">{row.plan}</td>
                    <td className="p-6 text-sm text-white/80 tabular-nums">{row.users.toLocaleString()}</td>
                    <td className="p-6 text-sm text-white/80 tabular-nums">{row.usage}</td>
                    <td className="p-6 text-sm text-white/80 tabular-nums">{row.mrr}</td>
                    <td className="p-6 text-xs text-white/40">{row.joined}</td>
                    <td className="p-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${sc.color}`}>
                          <Icon className={`w-3 h-3 ${sc.pulse ? "animate-pulse" : ""}`} />
                          {row.status}
                        </span>
                        <button className="p-1 text-white/20 hover:text-white transition-colors">
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
