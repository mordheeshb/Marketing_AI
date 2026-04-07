"use client";

import React, { useState } from "react";
import { Settings, Save, ToggleLeft, ToggleRight, AlertTriangle, Server, Globe, ShieldCheck, Mail } from "lucide-react";

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors border ${
        enabled ? "bg-red-500/20 border-red-500/40" : "bg-white/5 border-white/10"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
          enabled ? "translate-x-6 bg-red-400" : "translate-x-1 bg-white/20"
        }`}
      />
    </button>
  );
}

export default function AdminConfigPage() {
  const [flags, setFlags] = useState({
    maintenanceMode: false,
    signupsEnabled: true,
    aiProcessing: true,
    emailNotifications: true,
    auditLogging: true,
    ipWhitelist: false,
  });

  const toggle = (key: keyof typeof flags) => setFlags((prev) => ({ ...prev, [key]: !prev[key] }));

  const [saved, setSaved] = useState(false);
  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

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
            System Config <span className="text-white/20">/ Control</span>
          </h1>
          <p className="text-white/40 text-sm font-medium tracking-tight">Global platform settings, feature flags, and system parameters.</p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all ${
            saved
              ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
              : "bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20"
          }`}
        >
          <Save className="w-4 h-4" />
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {/* Maintenance Warning */}
      {flags.maintenanceMode && (
        <div className="flex items-start gap-3 p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-[var(--radius)]">
          <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-yellow-400">Maintenance Mode is ACTIVE</p>
            <p className="text-xs text-yellow-400/60 mt-0.5">All end-users will see the maintenance page. Disable to restore access.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Feature Flags */}
        <div className="premium-card p-8 border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-5">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <ToggleRight className="w-4 h-4 text-red-400" />
            </div>
            <h2 className="text-lg font-bold text-white">Feature Flags</h2>
          </div>
          {[
            { key: "maintenanceMode" as const, label: "Maintenance Mode", desc: "Block access for all non-admin users", icon: Settings },
            { key: "signupsEnabled" as const, label: "New Signups", desc: "Allow new companies to register", icon: Globe },
            { key: "aiProcessing" as const, label: "AI Processing Engine", desc: "Enable all AI generation pipelines", icon: Server },
          ].map(({ key, label, desc, icon: Icon }) => (
            <div key={key} className="flex items-center justify-between gap-4 py-3 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-white/30 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-white">{label}</p>
                  <p className="text-[11px] text-white/30">{desc}</p>
                </div>
              </div>
              <Toggle enabled={flags[key]} onToggle={() => toggle(key)} />
            </div>
          ))}
        </div>

        {/* Security Settings */}
        <div className="premium-card p-8 border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-5">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-red-400" />
            </div>
            <h2 className="text-lg font-bold text-white">Security & Compliance</h2>
          </div>
          {[
            { key: "emailNotifications" as const, label: "Email Notifications", desc: "Send security alerts to admins", icon: Mail },
            { key: "auditLogging" as const, label: "Audit Logging", desc: "Log all admin actions to the audit trail", icon: ShieldCheck },
            { key: "ipWhitelist" as const, label: "IP Whitelist Enforcement", desc: "Restrict admin access by IP address", icon: Globe },
          ].map(({ key, label, desc, icon: Icon }) => (
            <div key={key} className="flex items-center justify-between gap-4 py-3 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-white/30 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-white">{label}</p>
                  <p className="text-[11px] text-white/30">{desc}</p>
                </div>
              </div>
              <Toggle enabled={flags[key]} onToggle={() => toggle(key)} />
            </div>
          ))}
        </div>
      </div>

      {/* System Info */}
      <div className="premium-card p-8 border-white/5 space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-5">
          <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <Server className="w-4 h-4 text-red-400" />
          </div>
          <h2 className="text-lg font-bold text-white">System Information</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: "Platform Version", value: "v2.14.3" },
            { label: "Node Env", value: "Production" },
            { label: "Region", value: "us-east-1" },
            { label: "Last Deploy", value: "2h ago" },
            { label: "API Version", value: "v3" },
            { label: "DB Cluster", value: "pg-primary-07" },
            { label: "Cache Hit Rate", value: "94.2%" },
            { label: "Uptime", value: "99.999%" },
          ].map((item, i) => (
            <div key={i}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-0.5">{item.label}</p>
              <p className="text-sm font-bold text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
