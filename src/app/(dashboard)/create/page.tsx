"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useGenerator } from "@/hooks/useGenerator";
import {
  Sparkles, Image as ImageIcon, FileText, Send, Calendar,
  RefreshCw, Cpu, Copy, Coffee, ShoppingBag,
  Smile, Car, DollarSign, Briefcase, Zap, Home, Clock,
  Globe, ScanEye, Brain, Gauge, Loader2, Camera, AlertCircle, MonitorPlay, Film, Clapperboard,
} from "lucide-react";
import { toast } from "react-hot-toast";

// ─── ✦ Shared UI Components ───────────────────────────────────────────────────

function SettingsModal({ isOpen, onClose, title, children, footer }: {
  isOpen: boolean; onClose: () => void; title: string;
  children: React.ReactNode; footer: React.ReactNode;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="premium-card w-full max-w-md p-8 space-y-6 animate-in fade-in zoom-in-95 duration-300 border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.5)]">
        <h3 className="text-xl font-black text-white tracking-tight uppercase">{title}</h3>
        <div>{children}</div>
        <div className="pt-6 border-t border-white/5 flex justify-end gap-4">{footer}</div>
      </div>
    </div>
  );
}

function LoadingCard({ label, sub }: { label: string; sub?: string }) {
  return (
    <div className="h-64 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-50" />
      <div className="w-20 h-20 relative">
        <div className="absolute inset-0 rounded-full border-2 border-primary/10 animate-[spin_3s_linear_infinite]" />
        <div className="absolute inset-2 rounded-full border-2 border-t-primary/40 animate-[spin_2s_linear_infinite]" />
        <div className="absolute inset-4 rounded-full border border-primary/20 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Cpu className="w-7 h-7 text-primary animate-pulse" />
        </div>
      </div>
      <div className="space-y-1.5 text-center relative z-10">
        <p className="text-[10px] tracking-[0.3em] uppercase text-primary font-black animate-pulse">{label}</p>
        <p className="text-[9px] text-white/20 uppercase font-bold tracking-widest">{sub ?? "Initialising Neural Nodes..."}</p>
      </div>
    </div>
  );
}



// ─────────────────────────────────────────────────────────────────────────────
// ✦ Main Create Page
// ─────────────────────────────────────────────────────────────────────────────

export default function CreatePage() {
  const {
    productName, audience, platform, tone, taxonomy, storyContext, language, imageContext,
    brandLogo, primaryColor, secondaryColor,
    isGenerating, generatedContent,
    isGeneratingPoster, generatedPoster, posterError,
    isGeneratingVideo, generatedVideo, videoError, videoTaskId, finalVideoUrl, videoProgress,
    setField,
    startGeneration, generatePoster, generateVideo, pollVideoStatus,
    resetPoster, resetVideo,
  } = useGenerator();

  const [activeTab, setActiveTab] = useState<"text" | "image" | "video">("text");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  useEffect(() => { setMounted(true); }, []);

  // ── Event Handlers ──────────────────────────────────────────────────────────

  const handleGenerate = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    const ok = await startGeneration();
    if (ok) toast.success("NEURAL CAPTION READY");
    else handleError("TEXT SYNTHESIS FAILED", "Check your configuration.");
  };

  const handleGeneratePoster = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    const ok = await generatePoster();
    if (ok) toast.success("VISUAL ASSET SYNTHESIZED");
    else handleError("IMAGE GENERATION FAILED", "Rendering error.");
  };


  const handleError = (label: string, err: string | null) => {
    toast.error(`${label}: ${err || "Unknown Error"}`);
  };

  const handleDeploy = async (status: "Published" | "Scheduled" = "Published") => {
    if (!productName || !generatedContent) return toast.error("Generate content first.");
    setIsDeploying(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: productName, platform, content: generatedContent.caption,
          imageUrl: generatedPoster?.url || generatedContent.imageUrl,
          status, scheduledDate: status === "Scheduled" ? scheduledDate : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const existing = JSON.parse(localStorage.getItem("sidaz_local_posts") || "[]");
      localStorage.setItem("sidaz_local_posts", JSON.stringify([data.post, ...existing]));
      toast.success(data.message.toUpperCase());
      if (status === "Scheduled") setIsModalOpen(false);
    } catch (err: any) {
      toast.error(err.message.toUpperCase());
    } finally {
      setIsDeploying(false);
    }
  };

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success("COPIED"); };

  // ── Video Handling ──
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Stop polling if taskId is gone or status is final
    const stopPolling = () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };

    if (videoTaskId && (videoProgress < 100)) {
      stopPolling(); // Clear existing before starting new
      pollingRef.current = setInterval(async () => {
        const result = await pollVideoStatus();
        if (result === "done") {
          toast.success("🎬 VIDEO READY");
          stopPolling();
        } else if (result === "failed") {
          toast.error("Video failed (Check account credits)");
          stopPolling();
        }
      }, 5000);
    }
    return () => stopPolling();
  }, [videoTaskId, videoProgress, pollVideoStatus]);

  const handleGenerateVideo = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    resetVideo();
    const ok = await generateVideo();
    if (ok) toast.success("🎬 SCENES READY · Polling Runway...");
    else handleError("VIDEO FAILED", "Is Runway API active?");
  };

  const handleRefineImage = () => {
    if (!generatedPoster) return;
    // Don't just append, allow clean starting point for refinement
    setField("imageContext", "Refine my image: ");
    toast.success("REFINEMENT MODE ACTIVE — describe your changes.");
    // Scroll to the config area
    const configArea = document.getElementById("creative-config");
    if (configArea) configArea.scrollIntoView({ behavior: "smooth" });
  };

  if (!mounted) return (
    <div className="h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  // ── Config Data ─────────────────────────────────────────────────────────────
  const categories = [
    { id: "Software / Tech", icon: Zap, label: "Software" }, { id: "Food & Beverage", icon: Coffee, label: "Food" },
    { id: "Health & Beauty", icon: Smile, label: "Beauty" }, { id: "Fashion / Apparel", icon: ShoppingBag, label: "Fashion" },
    { id: "Real Estate", icon: Home, label: "Real Estate" }, { id: "Automotive", icon: Car, label: "Auto" },
    { id: "Financial Services", icon: DollarSign, label: "Finance" }, { id: "Other", icon: Briefcase, label: "Other" },
  ];

  const tabs = [
    { id: "text",  label: "Creative Copy", icon: FileText,  locked: false },
    { id: "image", label: "Visual Asset",  icon: ImageIcon,  locked: false },
    { id: "video", label: "Video Engine",  icon: Film,       locked: false },
  ];

  return (
    <div className="space-y-12 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

        {/* ── Configuration Panel ── */}
        <div className="premium-card p-10 lg:sticky lg:top-24 border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent shadow-2xl">
          <div className="space-y-1.5 mb-10 border-l-2 border-primary/30 pl-5">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Configuration</h3>
            <p className="text-lg font-black text-white tracking-tight uppercase leading-none">Creative Synthesis Node</p>
          </div>

          <div className="space-y-8">
            {/* Subject */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1">Subject Name</label>
              <input className="w-full bg-black/40 border border-white/5 rounded-xl h-14 px-5 text-white text-sm outline-none focus:border-primary/40 transition-all font-medium placeholder:text-white/10"
                placeholder="Product, brand or campaign..." value={productName} onChange={(e) => setField("productName", e.target.value)} />
            </div>

            {/* Platform + Tone */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1">Platform</label>
                <select className="w-full px-5 h-14 rounded-xl border border-white/5 bg-black/40 text-white text-sm outline-none appearance-none" value={platform} onChange={(e) => setField("platform", e.target.value)}>
                  {["Instagram", "LinkedIn", "Twitter", "Facebook", "TikTok", "YouTube"].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="space-y-2.5">
                <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1">Tone</label>
                <select className="w-full px-5 h-14 rounded-xl border border-white/5 bg-black/40 text-white text-sm outline-none appearance-none" value={tone} onChange={(e) => setField("tone", e.target.value)}>
                  {["Professional", "Friendly", "Witty", "Urgent"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1">Product Category</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categories.map((cat) => {
                  const CatIcon = cat.icon;
                  const isActive = taxonomy === cat.id;
                  return (
                    <button key={cat.id} onClick={() => setField("taxonomy", cat.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-2 group/cat ${isActive ? "bg-primary/20 border-primary/40 text-primary shadow-[0_0_20px_rgba(0,102,255,0.15)] scale-[1.02]" : "bg-black/40 border-white/5 text-white/30 hover:border-white/10 hover:text-white/60"}`}>
                      <CatIcon className={`w-4 h-4 ${isActive ? "text-primary" : "group-hover/cat:text-primary transition-colors"}`} />
                      <span className="text-[8px] font-black uppercase tracking-widest">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brand Identity — NEW 🔥 */}
            <div className="space-y-6 p-6 bg-white/[0.04] border border-white/5 rounded-2xl">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-primary tracking-[0.2em] uppercase flex items-center gap-2">
                  <MonitorPlay className="w-3.5 h-3.5" /> Brand Identity
                </label>
                {brandLogo && (
                  <button onClick={() => setField("brandLogo", "")} className="text-[8px] font-black text-white/20 uppercase hover:text-white transition-all">Clear</button>
                )}
              </div>
              
              <div className="flex gap-6 items-center">
                {/* Logo Upload */}
                <div className="relative group w-20 h-20 rounded-2xl bg-black/40 border-2 border-dashed border-white/5 flex items-center justify-center overflow-hidden hover:border-primary/40 transition-all cursor-pointer">
                  {brandLogo ? (
                    <img src={brandLogo} className="w-full h-full object-contain p-2" alt="Logo" />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 opacity-20 group-hover:opacity-60 transition-all">
                      <Camera className="w-5 h-5" />
                      <span className="text-[7px] font-black uppercase">Logo</span>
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

                {/* Color Palette */}
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[8px] font-black text-white/20 uppercase tracking-widest pl-1">Primary</label>
                    <div className="flex items-center gap-3 bg-black/40 border border-white/5 rounded-xl px-3 h-12">
                      <input type="color" value={primaryColor} onChange={(e) => setField("primaryColor", e.target.value)} className="w-6 h-6 rounded-lg bg-transparent border-none cursor-pointer" />
                      <span className="text-[9px] font-mono text-white/60 uppercase">{primaryColor}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[8px] font-black text-white/20 uppercase tracking-widest pl-1">Secondary</label>
                    <div className="flex items-center gap-3 bg-black/40 border border-white/5 rounded-xl px-3 h-12">
                      <input type="color" value={secondaryColor} onChange={(e) => setField("secondaryColor", e.target.value)} className="w-6 h-6 rounded-lg bg-transparent border-none cursor-pointer" />
                      <span className="text-[9px] font-mono text-white/60 uppercase">{secondaryColor}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Language */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1 flex items-center gap-2">
                <Globe className="w-3 h-3 text-primary/60" /> Output Language
              </label>
              <select className="w-full px-5 h-14 rounded-xl border border-white/5 bg-black/40 text-white text-sm outline-none appearance-none" value={language} onChange={(e) => setField("language", e.target.value)}>
                <option value="auto">🌐 Auto-Detect</option>
                <option value="English">🇬🇧 English</option>
                <option value="Arabic">🇸🇦 Arabic (العربية)</option>
                <option value="French">🇫🇷 French (Français)</option>
                <option value="Spanish">🇪🇸 Spanish (Español)</option>
                <option value="German">🇩🇪 German (Deutsch)</option>
                <option value="Hindi">🇮🇳 Hindi (हिन्दी)</option>
                <option value="Portuguese">🇧🇷 Portuguese (Português)</option>
                <option value="Japanese">🇯🇵 Japanese (日本語)</option>
                <option value="Chinese (Simplified)">🇨🇳 Chinese (简体中文)</option>
                <option value="Italian">🇮🇹 Italian (Italiano)</option>
              </select>
            </div>


            {/* Human Resonance Layer */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-primary tracking-[0.2em] uppercase flex items-center gap-2 pl-1">
                <Sparkles className="w-3 h-3" /> Human Resonance Layer
              </label>
              <textarea
                className="w-full p-5 rounded-xl border border-primary/20 bg-primary/[0.03] text-white text-sm min-h-[100px] outline-none focus:border-primary/50 transition-all resize-none placeholder:text-white/10 font-medium"
                placeholder="Add a real-life story to bypass 'AI-isms'..."
                value={storyContext} onChange={(e) => setField("storyContext", e.target.value)}
              />
            </div>

            {/* Visual Alignment - THE USER WISH NODE 🔥 */}
            <div className="space-y-4 p-6 bg-primary/[0.02] border border-primary/10 rounded-2xl relative overflow-hidden group/wish">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full pointer-events-none group-hover/wish:bg-primary/10 transition-all duration-700" />
              <label className="text-[10px] font-black text-primary tracking-[0.2em] uppercase flex items-center gap-2 pl-1">
                <ScanEye className="w-3.5 h-3.5" /> Visual Asset Wishes
              </label>
              <textarea
                className="w-full bg-black/40 border border-primary/10 rounded-xl p-5 text-white text-sm min-h-[120px] outline-none focus:border-primary/40 transition-all font-medium placeholder:text-white/10 relative z-10 resize-none leading-relaxed"
                placeholder="Describe your perfect image: e.g. 'A futuristic glass bottle floating in a neon-lit rain forest, 8k resolution, cinematic lighting'..."
                value={imageContext} onChange={(e) => setField("imageContext", e.target.value)}
              />
              <p className="text-[8px] font-black text-white/20 uppercase tracking-widest pl-1">Your wishes will be translated into cinematic prompts by the Creative Director AI.</p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <button onClick={handleGenerate} disabled={isGenerating}
                className="group relative w-full h-16 bg-primary text-black text-xs font-black tracking-[0.2em] uppercase rounded-xl transition-all hover:scale-[1.01] active:translate-y-1 shadow-lg disabled:opacity-60">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> Synthesizing...</> : <><Sparkles className="w-4 h-4" /> Launch Text Synthesis</>}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={handleGeneratePoster} disabled={isGeneratingPoster}
                  className="h-14 bg-primary/10 border border-primary/20 rounded-xl text-[9px] font-black uppercase tracking-widest text-primary hover:bg-primary/20 transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,102,255,0.1)]">
                  {isGeneratingPoster ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {isGeneratingPoster ? "Synthesizing..." : "Generate Perfect Image"}
                </button>
                <button onClick={handleGenerateVideo} disabled={isGeneratingVideo}
                  className="h-14 bg-white/[0.03] border border-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest text-white/50 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center gap-1.5">
                  {isGeneratingVideo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
                  {isGeneratingVideo ? "Processing..." : "Launch Video Engine"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Output Panel ── */}
        <div className="space-y-0">
          {/* Tab Switcher */}
          <div className="flex items-center gap-1 border border-white/5 rounded-2xl p-1.5 bg-white/[0.02] mb-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 h-12 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all ${activeTab === tab.id ? "bg-white/10 text-white shadow-inner" : "text-white/30 hover:text-white"}`}>
                  <Icon className="w-3.5 h-3.5" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── TEXT TAB ── */}
          {activeTab === "text" && (
            <div className="space-y-8">
              {isGenerating ? <LoadingCard label="Synthesizing Intelligence..." /> : !generatedContent ? (
                <div className="h-64 border border-dashed border-white/5 rounded-[32px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                  <FileText className="w-10 h-10 text-white/5 mb-4" />
                  <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em]">Configure & Launch Synthesis</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="premium-card p-0 overflow-hidden border-white/5 bg-[#111827] shadow-3xl animate-in fade-in slide-in-from-right-10 duration-700">
                    <div className="p-10 space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="text-[9px] font-black text-[#00FFCD] uppercase tracking-[0.3em]">Verified Narrative</h4>
                          <h4 className="text-[16px] font-black text-white uppercase tracking-tight">Handcrafted Synthesis</h4>
                        </div>
                        <button className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/30 hover:text-white transition-all" onClick={() => copy(generatedContent.caption)}>
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      {/* NLP Signals */}
                      {generatedContent.resonanceSignals && (
                        <div className="flex flex-wrap gap-2">
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full">
                            <Brain className="w-2.5 h-2.5 text-primary" />
                            <span className="text-[8px] font-black text-primary/80 uppercase tracking-widest">{generatedContent.resonanceSignals.emotion}</span>
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00FFCD]/10 border border-[#00FFCD]/20 rounded-full">
                            <Gauge className="w-2.5 h-2.5 text-[#00FFCD]" />
                            <span className="text-[8px] font-black text-[#00FFCD]/80 uppercase tracking-widest">{generatedContent.resonanceSignals.intent}</span>
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full">
                            <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">{generatedContent.resonanceSignals.audienceStyle}</span>
                          </div>
                        </div>
                      )}
                      <p className="text-[15px] font-medium leading-[1.7] text-white/90 selection:bg-[#00FFCD]/30">{generatedContent.caption}</p>
                      <div className="flex flex-wrap gap-2">
                        {generatedContent.hashtags.map(t => <span key={t} className="px-3 py-1 bg-white/[0.02] border border-white/5 rounded-lg text-[9px] font-black text-white/20 uppercase tracking-widest">{t}</span>)}
                      </div>
                    </div>

                    <div className="px-10 pb-10 grid grid-cols-2 gap-5">
                      <button onClick={() => setIsModalOpen(true)} className="h-16 rounded-2xl border border-white/5 bg-white/[0.02] text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-3">
                        <Calendar className="w-4 h-4 text-primary" /> Schedule Job
                      </button>
                      <button onClick={() => handleDeploy("Published")} disabled={isDeploying}
                        className="h-16 rounded-2xl bg-[#00FFCD] text-black text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_15px_40px_rgba(0,255,205,0.25)] hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
                        {isDeploying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Deploy Stream
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── IMAGE TAB ── */}
          {activeTab === "image" && (
            <div className="space-y-8">
              {/* Brand Asset Review */}
              {(brandLogo || primaryColor) && (
                <div className="flex items-center gap-6 p-6 bg-white/[0.02] border border-white/5 rounded-[32px] animate-in slide-in-from-top-4 duration-500">
                  <div className="space-y-2 flex-1">
                    <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] pl-1">Source Palette</p>
                    <div className="flex gap-2">
                       <div className="w-10 h-10 rounded-xl border border-white/10" style={{ backgroundColor: primaryColor }} />
                       <div className="w-10 h-10 rounded-xl border border-white/10" style={{ backgroundColor: secondaryColor }} />
                       <div className="flex-1 bg-black/40 rounded-xl border border-white/5 px-4 flex items-center">
                         <span className="text-[10px] font-mono text-white/40 uppercase">{primaryColor} / {secondaryColor}</span>
                       </div>
                    </div>
                  </div>
                  {brandLogo && (
                    <div className="space-y-2">
                      <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] text-right pr-1">Brand Anchor</p>
                      <div className="w-20 h-10 bg-black/40 rounded-xl border border-white/5 flex items-center justify-center p-2">
                        <img src={brandLogo} className="h-full object-contain" alt="Current Logo" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isGeneratingPoster ? <LoadingCard label="Synthesizing Visuals..." sub="Stability AI Core · Generating..." /> : !generatedPoster ? (
                <div className="h-96 border border-dashed border-white/5 rounded-[40px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                  <ImageIcon className="w-12 h-12 text-white/5 mb-4" />
                  <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em]">Click &ldquo;Image&rdquo; to Start</p>
                </div>
              ) : (
                <div className="premium-card p-0 overflow-hidden border-white/5 shadow-3xl bg-[#111827] animate-in zoom-in-95 duration-1000">
                  <div className="relative group aspect-square bg-black">
                    {!imgLoaded && !imgError && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black z-10">
                        <div className="w-16 h-16 relative">
                          <div className="absolute inset-0 rounded-full border-2 border-primary/10 animate-[spin_3s_linear_infinite]" />
                          <div className="absolute inset-2 rounded-full border-2 border-t-primary/40 animate-[spin_2s_linear_infinite]" />
                          <div className="absolute inset-4 rounded-full border border-primary/20 flex items-center justify-center bg-black/40">
                            <ImageIcon className="w-5 h-5 text-primary animate-pulse" />
                          </div>
                        </div>
                        <p className="text-[9px] font-black text-primary/60 uppercase tracking-[0.3em] animate-pulse">
                          {generatedPoster.engine?.includes("Stability") ? "Stability AI · Rendering..." : "Loading from CDN..."}
                        </p>
                      </div>
                    )}
                    {imgError ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 z-10">
                        <AlertCircle className="w-10 h-10 text-white/10" />
                        <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">Load Failed</p>
                        <button onClick={() => { setImgError(false); setImgLoaded(false); }}
                          className="px-4 py-2 bg-primary/20 border border-primary/40 rounded-lg text-[9px] font-black text-primary uppercase tracking-widest hover:bg-primary/30 transition-all">
                          Retry
                        </button>
                      </div>
                    ) : (
                      <img key={generatedPoster.url} src={generatedPoster.url} alt="AI Generated Visual"
                        className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                        onLoad={() => setImgLoaded(true)} onError={() => setImgError(true)} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent pointer-events-none" />
                    <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-xl border border-white/5 rounded-full">
                      <p className="text-[10px] font-black text-[#00FFCD] uppercase tracking-widest">
                        {generatedPoster.engine?.includes("Stability") ? "⚡ Stability AI" : generatedPoster.engine?.includes("Picsum") ? "📷 Picsum" : "⚡ FLUX CDN"}
                      </p>
                    </div>
                    <div className="absolute bottom-10 left-10 right-10 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-700">
                      <h5 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-3">Neural Vision String</h5>
                      <p className="text-xs italic text-white/80 leading-relaxed font-medium line-clamp-4">&quot;{generatedPoster.revisedPrompt}&quot;</p>
                    </div>
                  </div>
                  <div className="p-10 flex items-center justify-between">
                    <div className="flex gap-3">
                      <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[9px] font-black text-white/30 uppercase tracking-widest">1024 × 1024</div>
                      <div className={`px-4 py-2 rounded-xl border text-[9px] font-black uppercase tracking-widest ${generatedPoster.usedFallback ? "bg-white/5 border-white/5 text-white/30" : "bg-primary/10 border-primary/20 text-primary animate-pulse"}`}>
                        {generatedPoster.engine?.includes("Stability") ? "Stable Diffusion" : generatedPoster.usedFallback ? "Fallback" : "Neural Render"}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button className="h-12 w-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-white transition-all" onClick={() => copy(generatedPoster.url)}>
                        <Copy className="w-4 h-4" />
                      </button>
                      <button onClick={handleRefineImage} className="h-12 px-6 rounded-xl bg-primary/10 border border-primary/20 text-primary text-[9px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all flex items-center gap-2">
                        <RefreshCw className="w-3 h-3" /> Refine Visuals
                      </button>
                      <button className="h-12 px-8 rounded-xl bg-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all" onClick={() => window.open(generatedPoster.url, "_blank")}>
                        View Full
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── VIDEO TAB ── 🔥 RESTORED & PERFECTED */}
          {activeTab === "video" && (
            <div className="space-y-8">
              {!isGeneratingVideo && !generatedVideo ? (
                <div className="h-64 border border-dashed border-white/5 rounded-[40px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                  <Film className="w-10 h-10 text-white/5 mb-4" />
                  <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em]">Launch Video Synthesis Node</p>
                </div>
              ) : isGeneratingVideo ? (
                <LoadingCard label="Encoding Cinematic Frames..." sub="Runway Gen-3 Alpha Active." />
              ) : (
                <div className="space-y-6 animate-in slide-in-from-bottom-10 duration-700">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-[32px]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Clapperboard className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest">Runway Engine Active</p>
                        <p className="text-[16px] font-black text-white uppercase tracking-tight">{generatedVideo?.scenes.length} Scenic Clusters</p>
                      </div>
                    </div>
                    {videoTaskId && (
                      <div className="flex items-center gap-3 px-5 py-2.5 bg-white/5 border border-white/10 rounded-full">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">Rendering {videoProgress}%</span>
                      </div>
                    )}
                  </div>

                  {finalVideoUrl && (
                    <div className="premium-card p-0 overflow-hidden border-white/10 bg-black shadow-[0_40px_100px_rgba(0,0,0,0.8)]">
                      <video src={finalVideoUrl} controls className="w-full aspect-video" />
                      <div className="p-8 flex items-center justify-between bg-gradient-to-t from-black to-transparent">
                         <div>
                            <p className="text-[10px] font-black text-[#00FFCD] uppercase tracking-[0.2em]">Asset Verified</p>
                            <p className="text-[9px] text-white/30 uppercase mt-1">Runway Gen-3 Engine · High Fidelity</p>
                         </div>
                         <button onClick={() => window.open(finalVideoUrl, "_blank")}
                           className="h-12 px-8 rounded-xl bg-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">
                           Download Master
                         </button>
                      </div>
                    </div>
                  )}

                  {!finalVideoUrl && videoTaskId && (
                    <div className="h-48 border border-white/5 rounded-[32px] flex flex-col items-center justify-center gap-4 bg-white/[0.01]">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Generating Final Render...</p>
                        <div className="w-48 h-1.5 bg-white/5 rounded-full overflow-hidden">
                           <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${videoProgress || 5}%` }} />
                        </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Schedule Modal ── */}
      <SettingsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Cluster Scheduling"
        footer={(
          <div className="flex gap-4 w-full">
            <button className="flex-1 h-14 rounded-xl border border-white/5 text-[10px] font-black text-white/30 uppercase tracking-widest" onClick={() => setIsModalOpen(false)}>Abort</button>
            <button className="flex-1 h-14 rounded-xl bg-primary text-black text-[10px] font-black uppercase tracking-widest shadow-lg" onClick={() => handleDeploy("Scheduled")} disabled={!scheduledDate}>Confirm Job</button>
          </div>
        )}>
        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-white/20 tracking-widest uppercase pl-2">Node Activation Time</label>
            <input type="datetime-local" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full h-16 bg-black/40 border border-white/5 rounded-2xl px-6 text-white text-sm outline-none focus:border-primary/40 transition-all" />
          </div>
          <div className="p-5 bg-primary/5 border border-primary/20 rounded-2xl flex gap-4">
            <Clock className="w-5 h-5 text-primary flex-shrink-0" />
            <p className="text-[11px] text-white/40 leading-relaxed font-medium capitalize">This deployment will be queued for automated cross-channel broadcasting at the specified timestamp.</p>
          </div>
        </div>
      </SettingsModal>
    </div>
  );
}
