"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { ArrowLeft, Zap, Moon, Sun, Monitor } from "lucide-react";

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] p-8 lg:p-16 space-y-16">
      <div className="noise-overlay" />
      
      {/* Header */}
      <div className="max-w-7xl mx-auto space-y-4">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Marketing
        </Link>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white flex items-center gap-4">
          Human-Made Design System
          <span className="indicator-green px-3 py-1">v2.0</span>
        </h1>
        <p className="text-white/40 text-lg font-medium max-w-2xl leading-relaxed">
          The architectural rules, color palettes, and component library that power SIDAZ-M's premium, human-crafted experience.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Rules & Palettes */}
        <div className="lg:col-span-7 space-y-12">
          
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Core Principles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="premium-card p-6 border-l-4 border-l-primary/50">
                <h3 className="text-sm font-bold text-white mb-2">1. Mathematical Grid</h3>
                <p className="text-white/50 text-sm leading-relaxed">All margins, paddings, and boundaries adhere to a strict 4px/8px modular scale to ensure visual harmony.</p>
              </div>
              <div className="premium-card p-6 border-l-4 border-l-white/10">
                <h3 className="text-sm font-bold text-white mb-2">2. Light-Source Borders</h3>
                <p className="text-white/50 text-sm leading-relaxed">Top borders are lighter (12%) than bottom borders (4%) to emulate natural light on physical materials.</p>
              </div>
              <div className="premium-card p-6 border-l-4 border-l-white/10">
                <h3 className="text-sm font-bold text-white mb-2">3. Variable Transparency</h3>
                <p className="text-white/50 text-sm leading-relaxed">We use translucent whites (`white/5`, `white/20`) instead of hard hex grays, allowing the background to bleed through for integration.</p>
              </div>
              <div className="premium-card p-6 border-l-4 border-l-white/10">
                <h3 className="text-sm font-bold text-white mb-2">4. Hand-Set Typography</h3>
                <p className="text-white/50 text-sm leading-relaxed">Headers employ tighter tracking (`-0.02em`) to remove robotic spacing and create a denser, professional hierarchy.</p>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Color Palettes</h2>
            
            {/* Palette 1 */}
            <div className="premium-card p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">The "Charcoal Executive"</h3>
                  <p className="text-xs font-bold text-white/40 uppercase tracking-widest mt-1">Current Active Theme</p>
                </div>
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#030712] border border-white/10 shadow-inner" title="Body Background" />
                  <div className="w-10 h-10 rounded-full bg-[#0B0F1A] border border-white/10 shadow-inner" title="Surface/Card" />
                  <div className="w-10 h-10 rounded-full bg-[#FF7A00] border border-white/10 shadow-inner" title="Primary CTA" />
                  <div className="w-10 h-10 rounded-full bg-[#F9FAFB] border border-white/10 shadow-inner" title="Accent Text" />
                </div>
              </div>
            </div>

            {/* Indigo Context */}
            <div className="p-6 rounded-[var(--radius)] border border-indigo-500/10 bg-indigo-500/5 space-y-6">
               <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-indigo-400">The "Atmospheric Indigo"</h3>
                  <p className="text-xs font-bold text-indigo-400/50 uppercase tracking-widest mt-1">AI / Futuristic Alternative</p>
                </div>
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#0A0A14] border border-indigo-500/20 shadow-inner" title="Body Background" />
                  <div className="w-10 h-10 rounded-full bg-[#121220] border border-indigo-500/20 shadow-inner" title="Surface/Card" />
                  <div className="w-10 h-10 rounded-full bg-[#6366F1] border border-indigo-500/20 shadow-inner" title="Primary CTA" />
                  <div className="w-10 h-10 rounded-full bg-[#00FFD1] border border-indigo-500/20 shadow-inner" title="Accent Success" />
                </div>
              </div>
            </div>

            {/* Obsidian Context */}
            <div className="p-6 rounded-[var(--radius)] border border-[#27272A] bg-[#111111] space-y-6">
               <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-zinc-100">The "Inky Obsidian"</h3>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">Minimalist Marketing Alternative</p>
                </div>
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#000000] border border-zinc-800 shadow-inner" title="Body Background" />
                  <div className="w-10 h-10 rounded-full bg-[#111111] border border-zinc-800 shadow-inner" title="Surface/Card" />
                  <div className="w-10 h-10 rounded-full bg-[#F4F4F5] border border-zinc-800 shadow-inner" title="Primary CTA" />
                  <div className="w-10 h-10 rounded-full bg-[#888888] border border-zinc-800 shadow-inner" title="Accent Muted" />
                </div>
              </div>
            </div>

          </section>

        </div>

        {/* Right Column: Component Lab */}
        <div className="lg:col-span-5 space-y-8">
          <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Component Lab</h2>
          
          {/* Buttons */}
          <div className="premium-card p-6 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Action Elements</h3>
            <div className="flex flex-wrap gap-4">
              <button className="btn-primary">Primary Action</button>
              <button className="btn-secondary">Secondary Action</button>
            </div>
            <div className="flex flex-wrap gap-4 pt-4 border-t border-white/5">
              <Button size="sm">Small Btn</Button>
              <Button size="lg" variant="outline">Large Outline</Button>
            </div>
          </div>

          {/* Form Elements */}
          <div className="premium-card p-6 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Form Controls</h3>
            <div className="space-y-4">
              <Input label="Default Input" placeholder="Enter standard text..." />
              <Input label="Active Input" placeholder="Typing taking place..." defaultValue="Human-made design" autoFocus />
              <Input label="Error State" placeholder="Invalid data..." error="This field requires a valid format." />
            </div>
          </div>

          {/* Status Elements */}
          <div className="premium-card p-6 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Status & Badges</h3>
            <div className="flex flex-wrap gap-4">
              <span className="indicator-green">+24.5% Growth</span>
              <span className="text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                Visionary Tier
              </span>
              <span className="text-[11px] font-bold text-white/60 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                Archived
              </span>
            </div>
          </div>

          {/* Typography */}
          <div className="premium-card p-6 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Hierarchy (Outfit / Inter)</h3>
            <div className="space-y-4">
              <h1 className="text-4xl">Display Header 1</h1>
              <h2 className="text-2xl">Section Header 2</h2>
              <h3 className="text-lg">Subsection Header 3</h3>
              <p className="text-sm text-white/60">
                Body text uses Inter with `-0.01em` tracking for ideal legibility. It feels dense but readable.
              </p>
              <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/30">Micro-copy Label</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
