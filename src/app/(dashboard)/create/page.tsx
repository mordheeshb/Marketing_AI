"use client";

import React, { useState, useEffect, useRef } from "react";
import { useGenerator } from "@/hooks/useGenerator";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight, ArrowLeft, Loader2, Sparkles, Cpu, Globe, Rocket, TrendingUp, Zap, Target } from "lucide-react";

// ─── Shared UI Components ───────────────────────────────────────────────────

function SettingsModal({ isOpen, onClose, title, children, footer }: {
  isOpen: boolean; onClose: () => void; title: string;
  children: React.ReactNode; footer: React.ReactNode;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="industrial-card w-full max-w-md p-10 !bg-[#0f172a]/95 border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#6366f1] to-transparent opacity-50" />
        <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4 m-0">{title}</h3>
        <div className="py-6">{children}</div>
        <div className="pt-6 border-t border-white/5 flex justify-end gap-3">{footer}</div>
      </div>
    </div>
  );
}

function LoadingCard({ label, sub }: { label: string; sub?: string }) {
  return (
    <div className="h-64 bg-black/20 border border-white/5 rounded-xl flex flex-col items-center justify-center gap-4 relative overflow-hidden">
      <div className="w-12 h-12 border-2 border-white/10 border-t-orange-500 rounded-full animate-spin" />
      <div className="space-y-1 text-center">
        <p className="text-xs tracking-widest uppercase text-white font-bold">{label}</p>
        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">{sub ?? "Processing sequence..."}</p>
      </div>
    </div>
  );
}

// ─── Step Indicator Component ────────────────────────────────────────────────

function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { title: "Identity", icon: <Cpu className="w-4 h-4" /> },
    { title: "Strategy", icon: <Globe className="w-4 h-4" /> },
    { title: "Synthesis", icon: <Sparkles className="w-4 h-4" /> },
    { title: "Broadcast", icon: <Rocket className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto mb-20">
      <div className="relative flex items-center justify-between">
        {/* Background line behind circles only */}
        <div className="absolute top-5 left-0 w-full h-[1px] bg-zinc-800 z-0" />
        
        {steps.map((s, i) => {
          const stepNum = i + 1;
          const isActive = currentStep === stepNum;
          const isCompleted = currentStep > stepNum;

          return (
            <div key={s.title} className="relative z-10 flex flex-col items-center group">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 relative ${
                isActive ? "bg-white border-white text-black shadow-[0_0_30px_rgba(255,255,255,0.2)] scale-110" : 
                isCompleted ? "bg-[#6366f1] border-[#6366f1] text-white" : 
                "bg-[#020617] border-zinc-800 text-zinc-600"
              }`}>
                {isCompleted ? <Check className="w-5 h-5" /> : s.icon}
                
                {isActive && (
                  <div className="absolute -inset-1 border border-white/20 rounded-full animate-ping opacity-20 duration-[2000ms]" />
                )}
              </div>
              
              <div className="absolute top-14 whitespace-nowrap">
                <span className={`text-[9px] font-black uppercase tracking-[0.25em] transition-colors duration-300 ${
                  isActive ? "text-white" : "text-zinc-600"
                }`}>
                  {s.title}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ✦ Main Create Page
// ─────────────────────────────────────────────────────────────────────────────

export default function CreatePage() {
  const {
    productName, platform, tone, taxonomy, storyContext, language, imageContext, audience,
    brandLogo, primaryColor, secondaryColor, archetype,
    campaignId, campaigns, selectCampaign,
    trendingTopics, selectedTrend, fetchTrends, selectTrend,
    activeStep, setActiveStep,


    isGenerating, generatedContent,
    isGeneratingPoster, generatedPoster,
    isGeneratingVideo, generatedVideo, videoTaskId, finalVideoUrl, videoProgress,
    setField,
    startGeneration, generatePoster, generateVideo, pollVideoStatus,
    resetVideo,
  } = useGenerator();

  const [activeTab, setActiveTab] = useState<"text" | "image" | "video">("text");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  
  useEffect(() => { 
    setMounted(true); 
    fetchTrends();
  }, []);


  const handleGenerate = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    setActiveTab("text");
    const ok = await startGeneration();

    if (ok) toast.success("Draft synthesized.");
    else toast.error("Synthesis failed.");
  };

  const handleGeneratePoster = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    setActiveTab("image");
    setImgLoaded(false); // Reset load state for new generation
    const ok = await generatePoster();
    if (ok) toast.success("Asset rendered.");
    else toast.error("Rendering failed.");
  };

  const handleDeploy = async (status: "Published" | "Scheduled" = "Published") => {
    if (!productName || !generatedContent || typeof generatedContent !== 'object') return toast.error("Generate content first.");
    
    const finalContent = generatedContent.hashtags?.length 
      ? `${generatedContent.caption}\n\n${generatedContent.hashtags.map((t: string) => `#${t}`).join(" ")}`
      : generatedContent.caption;

    setIsDeploying(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: productName, 
          platform, 
          content: finalContent,
          imageUrl: generatedPoster?.url || generatedContent.imageUrl,
          campaignId,
          status, 
          scheduledDate: status === "Scheduled" ? scheduledDate : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const existing = JSON.parse(localStorage.getItem("sidaz_local_posts") || "[]");
      localStorage.setItem("sidaz_local_posts", JSON.stringify([data.post, ...existing]));
      toast.success("Broadcast successful.");
      if (status === "Scheduled") setIsModalOpen(false);
    } catch (err: any) {
      toast.error("Handshake failed.");
    } finally {
      setIsDeploying(false);
    }
  };

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success("Copied."); };

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stopPolling = () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
    if (videoTaskId && (videoProgress < 100)) {
      stopPolling();
      pollingRef.current = setInterval(async () => {
        const result = await pollVideoStatus();
        if (result === "done") {
          toast.success("Final render ready.");
          stopPolling();
        } else if (result === "failed") {
          toast.error("Encoding failed.");
          stopPolling();
        }
      }, 5000);
    }
    return () => stopPolling();
  }, [videoTaskId, videoProgress, pollVideoStatus]);

  const handleGenerateVideo = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    setActiveTab("video");
    resetVideo();
    const ok = await generateVideo();
    if (ok) toast.success("Sequence processing...");
    else toast.error("Video node failed.");
  };

  if (!mounted) return null;

  const categories = [
    { id: "Software / Tech", label: "Software" }, { id: "Food & Beverage", label: "Food" },
    { id: "Health & Beauty", label: "Beauty" }, { id: "Fashion / Apparel", label: "Fashion" },
    { id: "Real Estate", label: "Real Estate" }, { id: "Automotive", label: "Auto" },
    { id: "Financial Services", label: "Finance" }, { id: "Other", label: "Other" },
  ];

  const nextStep = () => {
    if (activeStep === 1 && (!brandLogo || !primaryColor)) {
      return toast.error("Define brand identity first.");
    }
    if (activeStep === 2 && !productName) {
      return toast.error("Define target architecture first.");
    }
    setActiveStep(Math.min(activeStep + 1, 4));
  };

  const prevStep = () => setActiveStep(Math.max(activeStep - 1, 1));

  return (
    <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12 space-y-12 animate-in fade-in duration-700">
      
      {/* Page Header */}
      <div className="flex flex-col gap-2 pb-10 border-b border-zinc-800">
        <h1 className="text-4xl font-black text-white m-0 uppercase flex items-center gap-4">
          Pipeline Controller
          <span className="text-[10px] font-black px-3 py-1 bg-[#6366f1]/20 border border-[#6366f1]/30 rounded-full tracking-[0.2em] text-[#6366f1]">v5.0.0</span>
        </h1>
        <p className="text-sm text-zinc-500 font-medium uppercase tracking-[0.2em]">Workflow Pipeline: Phase 0{activeStep} of 04</p>
      </div>

      <StepIndicator currentStep={activeStep} />

      <div className="min-h-[600px] relative">
        <AnimatePresence mode="wait">
          {/* STEP 1: IDENTITY */}
          {activeStep === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto space-y-10"
            >
              <div className="industrial-card p-10 space-y-10">
                <div className="space-y-2">
                  <h2 className="m-0 text-white">Identity Protocol</h2>
                  <p className="text-xs text-zinc-500 uppercase font-black tracking-widest italic">Phase 01: Injecting Brand DNA</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6">
                  <div className="space-y-6">
                    <span className="section-label">Central Logo Node</span>
                    <div className="relative group w-full aspect-square max-w-[200px] rounded-2xl bg-zinc-950 border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden hover:border-[#6366f1] transition-all cursor-pointer group">
                      {brandLogo ? (
                        <div className="relative w-full h-full p-6">
                          <img src={brandLogo} className="w-full h-full object-contain" alt="Logo" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Replace Node</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center group-hover:scale-110 transition-transform">
                             <Cpu className="w-5 h-5 text-zinc-500" />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Upload SVG/PNG</span>
                        </div>
                      )}
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => setField("brandLogo", ev.target?.result as string);
                          reader.readAsDataURL(file);
                        }
                      }} />
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="space-y-6">
                      <span className="section-label">Brand Archetype</span>
                      <select className="input-field appearance-none cursor-pointer" value={archetype} onChange={(e) => setField("archetype", e.target.value)}>
                        {["The Visionary", "The Rebel", "The Caregiver", "The Explorer", "The Sage", "The Magician"].map(a => <option key={a} value={a} className="bg-slate-900">{a}</option>)}
                      </select>
                    </div>

                    <div className="space-y-6">
                      <span className="section-label">Chromosphere (Colors)</span>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-lg px-3 h-12 group hover:border-[#6366f1] transition-colors">
                            <input type="color" value={primaryColor || "#6366f1"} onChange={(e) => setField("primaryColor", e.target.value)} className="w-6 h-6 rounded-full bg-transparent border-none cursor-pointer" />
                            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{primaryColor || "#6366f1"}</span>
                          </div>
                          <span className="text-[8px] font-black text-zinc-700 uppercase tracking-tighter">Primary Swatch</span>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-lg px-3 h-12 group hover:border-[#6366f1] transition-colors">
                            <input type="color" value={secondaryColor || "#ffffff"} onChange={(e) => setField("secondaryColor", e.target.value)} className="w-6 h-6 rounded-full bg-transparent border-none cursor-pointer" />
                            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{secondaryColor || "#ffffff"}</span>
                          </div>
                          <span className="text-[8px] font-black text-zinc-700 uppercase tracking-tighter">Accent Swatch</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-10 flex justify-end">
                  <button onClick={nextStep} className="btn-primary gap-4">
                    Initialize Strategy <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: STRATEGY */}
          {activeStep === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="industrial-card p-10 space-y-10">
                <div className="space-y-2">
                  <h2 className="m-0 text-white">Strategic Intention</h2>
                  <p className="text-xs text-zinc-500 uppercase font-black tracking-widest italic">Phase 02: Defining Narrative Constraints</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <span className="section-label">Target Architecture (Product Name)</span>
                      <input className="input-field"
                        placeholder="e.g., SIDAZ-M Platform" value={productName} onChange={(e) => setField("productName", e.target.value)} />
                    </div>

                    <div className="space-y-3">
                      <span className="section-label">Linguistic Node (Language)</span>
                      <select className="input-field appearance-none cursor-pointer" value={language} onChange={(e) => setField("language", e.target.value)}>
                        <option value="auto" className="bg-slate-900 font-black">Auto-Detect</option>
                        <option value="English" className="bg-slate-900">English</option>
                        <option value="Español" className="bg-slate-900">Español</option>
                        <option value="Deutsch" className="bg-slate-900">Deutsch</option>
                        <option value="Français" className="bg-slate-900">Français</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <span className="section-label">Network Protocol (Platform)</span>
                      <div className="grid grid-cols-3 gap-2">
                        {["Instagram", "LinkedIn", "Twitter", "Facebook", "TikTok", "YouTube"].map(p => (
                          <button key={p} onClick={() => setField("platform", p)} 
                            className={`h-10 text-[9px] font-black uppercase tracking-widest rounded-lg border transition-all ${platform === p ? "bg-white text-black border-white" : "bg-black/20 border-zinc-800 text-zinc-500 hover:text-white"}`}>
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="space-y-3">
                      <span className="section-label">Target Resonance (Audience)</span>
                      <input className="input-field"
                        placeholder="e.g., Tech Founders, Gen Z Designers..." value={audience} onChange={(e) => setField("audience", e.target.value)} />
                    </div>

                    <div className="space-y-3">
                      <span className="section-label">Sector Classification</span>
                      <div className="grid grid-cols-2 gap-2">
                        {categories.slice(0, 6).map((cat) => (
                           <button key={cat.id} onClick={() => setField("taxonomy", cat.id)}
                            className={`flex items-center justify-center h-10 rounded-lg border transition-all ${taxonomy === cat.id ? "bg-white text-black border-white font-black" : "bg-black/20 border-zinc-800 text-zinc-500 hover:text-white font-bold"}`}>
                            <span className="text-[9px] uppercase tracking-widest">{cat.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <span className="section-label">Semantic Tone</span>
                      <div className="flex gap-2">
                        {["Professional", "Technical", "Witty", "Minimalist"].map(t => (
                           <button key={t} onClick={() => setField("tone", t)}
                            className={`flex-1 h-10 rounded-lg border text-[9px] font-black uppercase tracking-widest transition-all ${tone === t ? "bg-white text-black border-white" : "bg-black/20 border-zinc-800 text-zinc-500 hover:text-white"}`}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <span className="section-label">Campaign Attachment</span>
                      <select 
                        className="input-field appearance-none cursor-pointer border-[#6366f1]/30 bg-[#6366f1]/5 text-[#6366f1] font-black" 
                        value={campaignId} 
                        onChange={(e) => selectCampaign(e.target.value)}
                      >
                        <option value="" className="bg-slate-900 italic">No Campaign Attached</option>
                        {campaigns.map(c => <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>)}
                      </select>
                      <p className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest px-1">Links this neural output to a strategic operation.</p>
                    </div>
                  </div>
                </div>


                <div className="space-y-4 pt-6">
                  <span className="section-label">Encoding Directives (Context)</span>
                  <textarea
                    className="input-field min-h-[100px] py-4 leading-relaxed resize-none"
                    placeholder="Provide additional strategic context or specific constraints..."
                    value={storyContext} onChange={(e) => setField("storyContext", e.target.value)}
                  />
                </div>

                {/* Trend Intelligence Widget */}
                <div className="space-y-6 pt-6 border-t border-zinc-900">
                   <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="section-label flex items-center gap-2">
                           <Zap className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                           Neural Trend Intelligence
                        </span>
                        <p className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest leading-none">Real-time market signals for high-virality hooks</p>
                      </div>
                      <button onClick={fetchTrends} className="text-[8px] font-black text-[#6366f1] uppercase tracking-widest hover:underline">Refresh Matrix</button>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {trendingTopics.map(trend => {
                         const isSelected = selectedTrend === trend.id;
                         return (
                            <button 
                              key={trend.id}
                              onClick={() => selectTrend(isSelected ? "" : trend.id)}
                              className={`industrial-card p-4 text-left transition-all group ${isSelected ? "border-[#6366f1] bg-[#6366f1]/5 shadow-[0_0_20px_rgba(99,102,241,0.15)]" : "hover:border-zinc-700"}`}
                            >
                               <div className="flex items-center justify-between mb-3">
                                  <span className="text-[8px] font-black text-white/40 uppercase tracking-tighter">{trend.platform}</span>
                                  <div className="flex items-center gap-1">
                                     <TrendingUp className="w-2.5 h-2.5 text-emerald-500" />
                                     <span className="text-[8px] font-black text-emerald-500">{trend.virality}%</span>
                                  </div>
                               </div>
                               <h4 className="text-[10px] font-black text-white uppercase tracking-tight mb-2 group-hover:text-[#6366f1] transition-colors">{trend.title}</h4>
                               <p className="text-[8px] text-zinc-600 font-medium leading-tight">Sug: {trend.suggestion}</p>
                            </button>
                         );
                      })}
                   </div>
                </div>


                <div className="pt-10 flex justify-between">
                  <button onClick={prevStep} className="btn-secondary gap-4">
                    <ArrowLeft className="w-4 h-4" /> Back to Identity
                  </button>
                  <button onClick={nextStep} className="btn-primary gap-4">
                    Begin Synthesis <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: SYNTHESIS */}
          {activeStep === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-[1400px] mx-auto space-y-12"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Actions Panel */}
                <div className="lg:col-span-5 space-y-8">
                  <div className="industrial-card p-10 space-y-10">
                    <div className="space-y-2">
                      <h2 className="m-0 text-white">Neural Synthesis</h2>
                      <p className="text-xs text-zinc-500 uppercase font-black tracking-widest italic">Phase 03: Activating Multimodal Nodes</p>
                    </div>

                    <div className="space-y-6 pt-6">
                      <div className="space-y-4">
                        <button onClick={handleGenerate} disabled={isGenerating}
                          className={`btn-primary w-full h-16 uppercase tracking-[0.2em] font-black text-xs gap-4 ${isGenerating ? "opacity-50" : ""}`}>
                          {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                          {isGenerating ? "Synthesizing Copy..." : "Render Neural Copy"}
                        </button>
                        <p className="text-[10px] text-zinc-600 font-bold text-center uppercase tracking-widest">Generates high-conversion text based on strategy</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <button onClick={handleGeneratePoster} disabled={isGeneratingPoster || isGenerating}
                          className="btn-secondary h-16 uppercase tracking-[0.1em] font-black text-[10px] flex flex-col gap-1 items-center justify-center">
                          {isGeneratingPoster ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                          <span>Visual Frame</span>
                        </button>
                        <button onClick={handleGenerateVideo} disabled={isGeneratingVideo || isGenerating}
                          className="btn-secondary h-16 uppercase tracking-[0.1em] font-black text-[10px] flex flex-col gap-1 items-center justify-center">
                          {isGeneratingVideo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                          <span>Motion Node</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-20 flex justify-between border-t border-zinc-800">
                      <button onClick={prevStep} className="btn-secondary h-12 text-[10px]">
                        Adjust Strategy
                      </button>
                      <button onClick={nextStep} className="btn-primary h-12 text-[10px]" disabled={!generatedContent}>
                        Review Results <ArrowRight className="w-4 h-4 ml-2" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Real-time Result Panel */}
                <div className="lg:col-span-7 space-y-8">
                  <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded-xl p-1.5 shadow-inner">
                    {["text", "image", "video"].map((id) => {
                      const isActive = activeTab === id;
                      return (
                        <button key={id} onClick={() => setActiveTab(id as any)}
                          className={`flex-1 h-12 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all ${isActive ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-zinc-300"}`}>
                          {id} Node
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-h-[500px]">
                    {activeTab === "text" && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                        {isGenerating ? <LoadingCard label="Synthesizing..." /> : !generatedContent ? (
                          <div className="h-[400px] border-2 border-dashed border-zinc-900 rounded-2xl flex flex-col items-center justify-center bg-zinc-950/20 grayscale opacity-40">
                             <Sparkles className="w-12 h-12 text-zinc-800 mb-6" />
                             <p className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.3em]">Awaiting Neural Signal</p>
                          </div>
                        ) : (
                          <div className="industrial-card p-0 overflow-hidden bg-zinc-950/40">
                            <div className="p-10 space-y-8">
                              <div className="flex items-center justify-between border-b border-zinc-800 pb-8">
                                <div className="space-y-1">
                                  <span className="text-[9px] font-black text-[#6366f1] uppercase tracking-[0.3em] font-mono">NODE RESULT: 0x42A</span>
                                  <h4 className="text-xl font-black text-white uppercase tracking-tighter">Copy Sequence</h4>
                                </div>
                                <button className="btn-secondary h-9 px-4 text-[9px] font-black" onClick={() => copy(generatedContent.caption)}>Copy</button>
                              </div>
                              <p className="text-base font-medium leading-[1.8] text-zinc-300 whitespace-pre-wrap">{generatedContent.caption}</p>
                              <div className="flex flex-wrap gap-2">
                                {generatedContent.hashtags.map(t => <span key={t} className="text-[10px] font-bold text-zinc-500 px-2.5 py-1 bg-zinc-900/80 rounded-md border border-zinc-800">#{t}</span>)}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === "image" && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                        {isGeneratingPoster ? <LoadingCard label="Rendering..." /> : !generatedPoster ? (
                          <div className="h-[500px] border-2 border-dashed border-zinc-900 rounded-2xl flex flex-col items-center justify-center bg-zinc-950/20 grayscale opacity-40">
                             <Cpu className="w-12 h-12 text-zinc-800 mb-6" />
                             <p className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.3em]">Visual Frame Pending</p>
                          </div>
                        ) : (
                          <div className="industrial-card p-3 bg-zinc-950/40 relative">
                            <div className="aspect-square bg-black rounded-lg overflow-hidden border border-zinc-800 relative">
                               {brandLogo && (
                                  <div className="absolute bottom-6 right-6 z-20 w-16 h-16 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg p-2.5">
                                    <img src={brandLogo} alt="" className="w-full h-full object-contain" />
                                  </div>
                               )}
                               <img key={generatedPoster.url} src={generatedPoster.url} alt="" className={`w-full h-full object-cover transition-opacity duration-1000 ${imgLoaded ? "opacity-100" : "opacity-0"}`} onLoad={() => setImgLoaded(true)} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === "video" && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                        {isGeneratingVideo ? <LoadingCard label="Encoding..." /> : !generatedVideo ? (
                          <div className="h-[500px] border-2 border-dashed border-zinc-900 rounded-2xl flex flex-col items-center justify-center bg-zinc-950/20 grayscale opacity-40">
                             <Rocket className="w-12 h-12 text-zinc-800 mb-6" />
                             <p className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.3em]">Sequence Node Required</p>
                          </div>
                        ) : (
                          <div className="industrial-card p-10 space-y-8 bg-zinc-950/40">
                            {finalVideoUrl ? (
                              <div className="rounded-xl overflow-hidden border border-zinc-800 shadow-2xl bg-black">
                                <video src={finalVideoUrl} controls className="w-full" />
                              </div>
                            ) : (
                              <div className="h-[400px] bg-zinc-950 flex flex-col items-center justify-center border border-zinc-900 rounded-xl gap-8 px-20 text-center">
                                <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden relative">
                                   <div className="absolute inset-y-0 left-0 bg-[#6366f1] transition-all duration-500 shadow-[0_0_15px_#6366f1]" style={{ width: `${videoProgress}%` }} />
                                </div>
                                <div className="space-y-2">
                                  <p className="text-[10px] font-black text-white uppercase tracking-[0.4em] animate-pulse">Encoding Node {videoProgress}%</p>
                                  <p className="text-[9px] text-zinc-600 uppercase font-bold tracking-widest leading-relaxed">System is synthesizing high-fidelity motion frames from neural memory.</p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: BROADCAST / REVIEW */}
          {activeStep === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto"
            >
              <div className="industrial-card p-0 overflow-hidden">
                <div className="p-12 space-y-12">
                   <div className="space-y-3">
                      <h2 className="m-0 text-white flex items-center gap-4">
                         Final Review
                         <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      </h2>
                      <p className="text-xs text-zinc-500 uppercase font-black tracking-widest italic">Phase 04: Deployment Control</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-black/40 p-10 rounded-2xl border border-zinc-900">
                      <div className="space-y-6">
                        <span className="section-label">Static Visual Archive</span>
                        <div className="aspect-video bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800">
                           {generatedPoster?.url && <img src={generatedPoster.url} className="w-full h-full object-cover" alt="" />}
                        </div>
                        <div className="space-y-2">
                           <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest block">System Protocol</span>
                           <span className="text-xs font-bold text-white uppercase tracking-tight">{platform} · {tone} Tone</span>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div className="space-y-4">
                           <span className="section-label">Narrative Buffer</span>
                           <div className="p-6 bg-zinc-950 border border-zinc-900 rounded-xl">
                              <p className="text-xs font-medium text-zinc-400 leading-relaxed italic m-0 line-clamp-6">"{generatedContent?.caption}"</p>
                           </div>
                        </div>

                        <div className="space-y-4">
                           <span className="section-label">Sync Status</span>
                           <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full bg-green-500/20 flex items-center justify-center">
                                 <div className="w-1 h-1 rounded-full bg-green-500" />
                              </div>
                              <span className="text-[10px] font-black text-white uppercase tracking-widest">Post Ready for Global Stream</span>
                           </div>
                        </div>

                        {campaignId && (
                          <div className="space-y-4 pt-4 border-t border-zinc-900/50">
                             <span className="section-label text-[#6366f1]">Operation Assignment</span>
                             <div className="flex items-center gap-3 px-3 py-2 bg-[#6366f1]/5 border border-[#6366f1]/20 rounded-lg">
                                <Target className="w-3.5 h-3.5 text-[#6366f1]" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none mt-0.5">
                                  {campaigns.find(c => c.id === campaignId)?.name || "External Operation"}
                                </span>
                             </div>
                          </div>
                        )}
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                      <button onClick={() => setIsModalOpen(true)} className="btn-secondary h-16 text-[11px] font-black uppercase tracking-widest gap-3">
                         <Loader2 className="w-4 h-4 opacity-40" /> Job Scheduler
                      </button>
                      <button onClick={() => handleDeploy("Published")} disabled={isDeploying}
                        className="btn-primary h-16 text-[11px] font-black uppercase tracking-widest gap-4">
                        {isDeploying ? <Loader2 className="w-5 h-5 animate-spin" /> : <Rocket className="w-5 h-5" />}
                        {isDeploying ? "Synchronizing..." : "Initiate Broadcast"}
                      </button>
                   </div>

                   <div className="pt-8 border-t border-zinc-900">
                      <button onClick={prevStep} className="btn-ghost text-[10px] uppercase font-black tracking-widest">
                         Re-enter Synthesis Phase
                      </button>
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <SettingsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Job Scheduler"
        footer={(
          <div className="flex gap-4 w-full">
            <button className="flex-1 btn-secondary h-14" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button className="flex-1 btn-primary h-14" onClick={() => handleDeploy("Scheduled")} disabled={!scheduledDate}>Schedule Launch</button>
          </div>
        )}>
        <div className="space-y-6">
          <div className="space-y-3">
            <span className="section-label">Launch Timestamp</span>
            <input type="datetime-local" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)}
              className="input-field" style={{ colorScheme: 'dark' }} />
          </div>
          <p className="text-[10px] text-zinc-500 font-medium leading-relaxed uppercase tracking-widest">Deployment will occur at the specified chronosphere interval.</p>
        </div>
      </SettingsModal>
    </div>
  );
}


