"use client";

import React, { useState } from "react";
import { Users, Search, Plus, ShieldCheck, ShieldAlert, UserX } from "lucide-react";

const users = [
  { name: "Alice Chen", email: "alice@vercel.com", company: "Vercel Corp", role: "Admin", plan: "Enterprise", status: "Active", lastSeen: "2m ago" },
  { name: "Bob Smith", email: "bob@stripe.com", company: "Stripe Inc", role: "User", plan: "Enterprise", status: "Active", lastSeen: "1h ago" },
  { name: "Carol Watts", email: "carol@linear.app", company: "Linear App", role: "Admin", plan: "Scale", status: "Suspended", lastSeen: "3d ago" },
  { name: "Dan Reeves", email: "dan@acme.com", company: "Acme Logistics", role: "User", plan: "Pro", status: "Active", lastSeen: "20m ago" },
  { name: "Eva Lin", email: "eva@nexusgaming.io", company: "Nexus Gaming", role: "User", plan: "Scale", status: "Inactive", lastSeen: "14d ago" },
  { name: "Frank Dor", email: "frank@orbit.studio", company: "Orbit Studios", role: "Admin", plan: "Pro", status: "Active", lastSeen: "5m ago" },
];

const roleIcons: Record<string, React.ElementType> = {
  Admin: ShieldCheck,
  User: Users,
};

const statusStyle: Record<string, string> = {
  Active: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  Suspended: "text-red-400 bg-red-500/10 border-red-500/20",
  Inactive: "text-white/40 bg-white/5 border-white/10",
};

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.company.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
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
            Users <span className="text-white/20">/ Registry</span>
          </h1>
          <p className="text-white/40 text-sm font-medium tracking-tight">Global user management across all enterprise tenants.</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-[11px] font-bold uppercase tracking-widest hover:bg-red-500/20 transition-colors">
          <Plus className="w-4 h-4" /> Invite User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: "84,092" },
          { label: "Active Now", value: "3,241" },
          { label: "Admins", value: "1,056" },
          { label: "Suspended", value: "128" },
        ].map((s, i) => (
          <div key={i} className="premium-card p-5 border-white/5 space-y-1">
            <p className="text-[10px] uppercase font-bold tracking-widest text-white/30">{s.label}</p>
            <p className="text-2xl font-black text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative group max-w-lg">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-white/60 transition-colors" />
        <input
          type="text"
          placeholder="Search by name, email, or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius)] h-12 pl-12 pr-5 text-white text-sm focus:border-white/20 transition-all outline-none placeholder:text-white/20"
        />
      </div>

      {/* Table */}
      <div className="premium-card overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-medium">
            <thead className="border-b border-white/5 bg-white/[0.02]">
              <tr>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">User</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Company</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Role</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Plan</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Last Seen</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((u, i) => {
                const RoleIcon = roleIcons[u.role] ?? UserX;
                return (
                  <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white group-hover:bg-red-500 group-hover:border-red-500 transition-colors">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{u.name}</p>
                          <p className="text-[10px] text-white/30">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6 text-sm text-white/60">{u.company}</td>
                    <td className="p-6">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                        <RoleIcon className="w-3.5 h-3.5" />
                        {u.role}
                      </div>
                    </td>
                    <td className="p-6 text-xs font-bold text-white/60 tracking-wider uppercase">{u.plan}</td>
                    <td className="p-6 text-xs text-white/30">{u.lastSeen}</td>
                    <td className="p-6 text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusStyle[u.status]}`}>
                        {u.status}
                      </span>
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
