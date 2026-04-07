"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, 
  CheckCircle, 
  Sparkles, 
  Layout, 
  Share2, 
  Clock, 
  BarChart, 
  Bot,
  Type,
  Image as ImageIcon,
  Hash
} from "lucide-react";

// --- Components ---

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="px-5 py-2 rounded-full bg-primary/10 text-primary text-[11px] font-black uppercase tracking-[0.25em] mb-10 inline-block border border-primary/30">
    {children}
  </span>
);

const FeatureCard = ({ icon: Icon, title, description, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    className="premium-card p-12 space-y-8 group"
  >
    <div className="w-16 h-16 ai-gradient-bg rounded-[1.25rem] flex items-center justify-center shadow-2xl shadow-blue-500/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-700">
      <Icon className="text-white w-8 h-8" />
    </div>
    <div className="space-y-4">
      <h3 className="text-3xl font-black tracking-tight text-white group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-slate-400 font-medium leading-relaxed text-lg">
        {description}
      </p>
    </div>
  </motion.div>
);

// --- AI Generation Demo Component ---
const AIDemo = () => {
  const [step, setStep] = useState(0);
  const [caption, setCaption] = useState("");
  const fullCaption = "Crafting high-impact narratives that resonate and convert. 🧡 #HumanMade #CreativeVision #PremiumDesign";

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 4);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (step === 1) {
      let i = 0;
      setCaption("");
      const typeTimer = setInterval(() => {
        setCaption(fullCaption.slice(0, i));
        i++;
        if (i > fullCaption.length) clearInterval(typeTimer);
      }, 25);
      return () => clearInterval(typeTimer);
    }
  }, [step]);

  return (
    <div className="relative w-full max-w-5xl mx-auto mt-32 px-4 sm:px-6">
      <div className="glass-dark rounded-[3rem] p-1.5 border-white/5 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-primary opacity-5 blur-[120px] -z-10" />
        
        <div className="bg-[#0D121F] rounded-[2.8rem] overflow-hidden">
          {/* Header */}
          <div className="px-10 py-8 border-b border-white/5 flex items-center justify-between">
            <div className="flex gap-2.5">
              <div className="w-3.5 h-3.5 rounded-full bg-white/10" />
              <div className="w-3.5 h-3.5 rounded-full bg-white/10" />
              <div className="w-3.5 h-3.5 rounded-full bg-white/10" />
            </div>
            <div className="bg-white/5 px-5 py-1.5 rounded-full border border-white/10">
              <span className="text-[11px] font-black text-white/50 uppercase tracking-widest">SIDAZ Creative Studio</span>
            </div>
            <div className="w-20" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-white/5">
            {/* Left Panel: Inputs */}
            <div className="p-12 space-y-12">
              <div className="space-y-5">
                <label className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">Creative Direction</label>
                <div className="bg-white/5 border border-white/10 p-7 rounded-3xl text-white/90 font-bold text-xl italic leading-relaxed">
                  Design a premium campaign for our artisanal collection...
                </div>
              </div>
              
              <div className="space-y-8">
                {[
                  { icon: Type, label: "Narrative Copy", color: "text-blue-400", active: step >= 1 },
                  { icon: ImageIcon, label: "High-Fi Visuals", color: "text-blue-500", active: step >= 2 },
                  { icon: Hash, label: "Targeted Tags", color: "text-blue-600", active: step >= 3 },
                ].map((item, idx) => (
                  <div key={idx} className={`flex items-center gap-8 transition-all duration-700 ${item.active ? "opacity-100 translate-x-4" : "opacity-10"}`}>
                    <div className={`p-5 rounded-2xl bg-white/5 border border-white/10 ${item.color}`}>
                      <item.icon className="w-7 h-7" />
                    </div>
                    <span className="text-xl font-black text-white tracking-widest uppercase italic">{item.label}</span>
                    {item.active && <CheckCircle className="w-6 h-6 text-blue-500 ml-auto animate-in zoom-in duration-500" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Panel: Output Preview */}
            <div className="p-12 bg-white/[0.02] flex flex-col items-center justify-center min-h-[500px]">
               <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div 
                    key="idle"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="flex flex-col items-center gap-10 text-center"
                  >
                    <div className="relative">
                      <div className="w-28 h-28 rounded-full border-2 border-dashed border-blue-500/20 animate-spin flex items-center justify-center" />
                      <Bot className="w-12 h-12 text-blue-500/50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-white/30 font-black uppercase tracking-[0.3em] text-xs">Awaiting Vision...</p>
                  </motion.div>
                )}

                {step >= 1 && (
                  <motion.div 
                    key="output"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full space-y-10"
                  >
                    {/* Visual Card */}
                    <motion.div 
                       initial={{ opacity: 0, scale: 0.98 }}
                       animate={{ opacity: step >= 2 ? 1 : 0.1, scale: step >= 2 ? 1 : 0.98 }}
                       transition={{ duration: 1 }}
                       className="aspect-[4/3] rounded-[2.5rem] overflow-hidden relative shadow-2xl border border-white/10"
                    >
                      <img 
                        src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=600&fit=crop" 
                        alt="Abstract Art" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-10 pt-32 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/80 to-transparent">
                        <div className="h-4 w-3/4 bg-white/20 rounded-full mb-4" />
                        <div className="h-4 w-1/2 bg-white/10 rounded-full" />
                      </div>
                    </motion.div>

                    {/* Caption Box */}
                    <div className="bg-white/5 border border-white/10 p-8 rounded-3xl min-h-[120px] shadow-inner relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary/40" />
                      <p className="text-white/90 font-bold text-base leading-relaxed pl-2">
                        {caption}
                        <span className="w-2 h-5 bg-primary inline-block ml-2 animate-pulse" />
                      </p>
                    </div>
                  </motion.div>
                )}
               </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---

export default function MarketingPage() {
  return (
    <div className="overflow-hidden bg-[var(--background)] relative">
      {/* Background Technical Grid */}
      <div className="absolute inset-0 grid-bg opacity-[0.05] pointer-events-none" />

      {/* Hero Section: Logic & Precision */}
      <section className="relative pt-48 pb-32 px-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center space-y-12">
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
             className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10">
               <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
               <span className="text-[11px] font-bold uppercase tracking-wider text-primary/80">Platform v2.0 is live</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-white max-w-5xl mx-auto leading-[1.05]">
              Automate Marketing with <br />
              <span className="ai-gradient-text">Absolute Precision.</span>
            </h1>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-lg md:text-xl text-white/40 font-medium max-w-3xl border-l border-white/10 pl-8 text-left italic"
          >
            SIDAZ-M is the high-performance engine for creative teams. We blend technical intelligence with human intent to build resilient brand narratives.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Link href="/create" className="btn-primary h-14 px-10 text-base">
              Get started for free
            </Link>
            <Link href="#pricing" className="btn-secondary h-14 px-10 text-base">
              View investment tiers
            </Link>
          </motion.div>

          {/* Platform Preview: Linear-Style */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="w-full max-w-6xl mt-20 relative"
          >
            <div className="premium-card bg-[#0D121F] border-white/5 shadow-2xl p-4 md:p-6">
               <div className="aspect-[16/9] rounded-lg bg-[#030712] border border-white/5 overflow-hidden relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
                  <AIDemo />
               </div>
            </div>
            
            {/* Structural Elements for Depth */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 blur-[80px] rounded-full -z-10" />
            <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-white/5 blur-[100px] rounded-full -z-10" />
          </motion.div>
        </div>
      </section>

      {/* Feature Architecture: Structured Grid */}
      <section className="py-32 px-6 border-y border-white/5 bg-white/[0.01]" id="features">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
           {[
             { title: "Neural Synthesis", desc: "Advanced LLM architecture trained on high-converting enterprise narratives.", icon: Bot },
             { title: "Visual Logic", desc: "Systematic design generation that respects your brand's strict visual guidelines.", icon: Sparkles },
             { title: "Global Sync", desc: "Propagate your intent across all digital frontiers with sub-second latency.", icon: Share2 },
           ].map((feature, i) => (
             <div key={i} className="space-y-6 p-8 border-l border-white/5 group hover:bg-white/[0.02] transition-all">
                <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">{feature.title}</h3>
                <p className="text-white/40 text-sm font-medium leading-relaxed italic">{feature.desc}</p>
             </div>
           ))}
        </div>
      </section>





      {/* Investment Tiers: Logic Over Hype */}
      <section className="max-w-7xl mx-auto py-32 px-6" id="pricing">
        <div className="max-w-3xl mb-24 space-y-6">
          <Badge>Transparent Tiers</Badge>
          <h2 className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">Investment.</h2>
          <p className="text-lg text-white/40 font-medium">Clear, performance-driven pricing for growing teams.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[
             { name: "Pro", price: "24", feat: ["10k Operations / mo", "Standard Forge", "Basic Optics"] },
             { name: "Scale", price: "89", feat: ["Unlimited Operations", "High-Fi Forge", "Custom APIs", "Priority Pulse"], popular: true },
             { name: "Enterprise", price: "Custom", feat: ["Private Node", "Deep Memory Lab", "Sovereign Support", "SLA Guarantee"] },
           ].map((plan, i) => (
             <div key={i} className={`premium-card p-10 flex flex-col justify-between ${plan.popular ? "border-primary/40 bg-primary/[0.02]" : ""}`}>
                <div className="space-y-10">
                   <div className="space-y-4">
                      <h3 className="text-lg font-bold text-white uppercase tracking-wider">{plan.name}</h3>
                      <div className="flex items-baseline gap-2">
                         <span className="text-5xl font-bold text-white tracking-tight">{plan.price === "Custom" ? "" : "$"}{plan.price}</span>
                         {plan.price !== "Custom" && <span className="text-white/20 text-xs font-bold font-mono">/MO</span>}
                      </div>
                   </div>
                   <ul className="space-y-4">
                      {plan.feat.map((f, j) => (
                        <li key={j} className="flex items-center gap-3 text-sm text-white/40 font-medium">
                           <CheckCircle className="w-4 h-4 text-primary" />
                           {f}
                        </li>
                      ))}
                   </ul>
                </div>
                <button className={`w-full py-3 rounded-lg font-bold text-xs uppercase tracking-widest mt-12 transition-all ${plan.popular ? "bg-white text-black hover:bg-primary hover:text-white shadow-lg shadow-white/5" : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white border border-white/5"}`}>
                   {plan.price === "Custom" ? "Talk to Sales" : "Choose Plan"}
                </button>
             </div>
           ))}
        </div>
      </section>

      {/* Terminal CTA: Snappy & Serious */}
      <section className="max-w-7xl mx-auto py-32 px-6 relative">
        <div className="premium-card p-16 md:p-24 text-center border-white/10 bg-white/[0.01] relative overflow-hidden group">
          <div className="absolute inset-0 grid-bg opacity-[0.03] pointer-events-none" />
          <div className="relative z-10 space-y-12">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
              Ready to <span className="text-white/40">Scale?</span>
            </h2>
            <p className="text-lg md:text-xl text-white/30 max-w-2xl mx-auto font-medium italic">
              Join the league of high-growth teams engineering their future with SIDAZ-M. Precision starts today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/create" className="btn-primary h-14 px-12 group">
                 Initialize Access
                 <ArrowRight className="w-4 h-4 ml-3 group-hover:translate-x-2 transition-transform" />
              </Link>
              <Link href="#" className="btn-secondary h-14 px-12">
                 Read Documentation
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Visual Rythm Spacer */}
      <div className="h-24" />
    </div>
  );
}
