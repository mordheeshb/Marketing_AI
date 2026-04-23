"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useGenerator } from "@/hooks/useGenerator";
import { trackEvent } from "@/utils/trackEvent";
import {
  Sparkles,
  Image as ImageIcon,
  Film,
  FileText,
  Send,
  Calendar,
  RefreshCw,
  Cpu,
  Copy,
  Hash,
  Lock,
  Mic,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Coffee,
  ShoppingBag,
  Smile,
  Car,
  DollarSign,
  GraduationCap,
  Briefcase,
  Zap,
  Home,
  Clapperboard,
  Clock,
  ArrowRight
} from "lucide-react";
import { toast } from "react-hot-toast";

// ─── Shared Components ────────────────────────────────────────────────────────

function SettingsModal({ isOpen, onClose, title, children, footer }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer: React.ReactNode;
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

function LoadingCard({ label }: { label: string }) {
  return (
    <div className="h-64 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-6 relative overflow-hidden group">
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
        <p className="text-[9px] text-white/20 uppercase font-bold tracking-widest">Initialising Neural Nodes...</p>
      </div>
    </div>
  );
}

function ComingSoonCard({ icon: Icon, title, bullets }: { icon: React.ElementType; title: string; bullets: string[] }) {
  return (
    <div className="h-full min-h-[560px] border border-dashed border-white/5 rounded-[32px] flex flex-col items-center justify-center p-12 text-center bg-white/[0.01] space-y-8">
      <div className="w-20 h-20 bg-white/[0.02] rounded-2xl flex items-center justify-center border border-white/5 relative">
        <Icon className="w-9 h-9 text-white/10" />
        <span className="absolute -top-2 -right-2 bg-primary/20 border border-primary/40 text-primary text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">Soon</span>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Lock className="w-3.5 h-3.5 text-white/20" />
          <h3 className="text-xl font-bold text-white tracking-tight uppercase">{title}</h3>
        </div>
        <p className="text-sm text-white/20 max-w-xs leading-relaxed font-medium">This module is in the research phase and will be deployed in an upcoming synthesis cycle.</p>
      </div>
      <ul className="space-y-3 text-left w-full max-w-xs">
        {bullets.map((b, i) => (
          <li key={i} className="flex items-start gap-3 text-xs text-white/30">
            <ChevronRight className="w-3.5 h-3.5 text-primary/40 flex-shrink-0 mt-0.5" />
            {b}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function CreatePage() {
  const {
    productName, audience, platform, tone, taxonomy, storyContext,
    isGenerating, generatedContent, captionError,
    isGeneratingScript, videoScript, scriptError,
    isGeneratingPoster, generatedPoster, posterError,
    setField, startGeneration, generateVideoScript, generatePoster,
    resetScript, resetPoster, reset, activeProjectId
  } = useGenerator();

  const [activeTab, setActiveTab] = useState<"text" | "image" | "video">("text");
  const [activeStep, setActiveStep] = useState<number>(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [editableScript, setEditableScript] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);
  const [mounted, setMounted] = useState(false);

  const steps = [
    { id: 1, label: "Create", desc: "Identity Node" },
    { id: 2, label: "Optimize", desc: "Enhancement" },
    { id: 3, label: "Review", desc: "Audit Output" },
    { id: 4, label: "Publish", desc: "Deploy Stream" },
    { id: 5, label: "Track Progress", desc: "Analytics Status" }
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (videoScript) setEditableScript(videoScript.fullScript);
  }, [videoScript]);

  if (!mounted) return (
    <div className="h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  const handleGenerate = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    trackEvent("text_synthesis_initiated", "Creation", { productName, platform, tone });
    setActiveStep(2);
    const ok = await startGeneration();
    if (ok) {
      trackEvent("text_synthesis_completed", "Creation", { status: "success" });
      toast.success("NEURAL CAPTION READY");
      setActiveStep(3);
    } else {
      trackEvent("text_synthesis_failed", "Error", { status: "failed" });
      toast.error("SYNTHESIS FAILED");
    }
  };

  const handleGenerateScript = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    trackEvent("script_synthesis_initiated", "Creation", { productName });
    resetScript();
    const ok = await generateVideoScript();
    if (ok) {
      trackEvent("script_synthesis_completed", "Creation", { status: "success" });
      toast.success("LOGIC SCRIPT READY");
    } else {
      trackEvent("script_synthesis_failed", "Error", { status: "failed" });
      toast.error("SCRIPTING FAILED");
    }
  };

  const handleGeneratePoster = async () => {
    if (!productName?.trim()) return toast.error("Enter a subject.");
    trackEvent("visual_synthesis_initiated", "Creation", { productName, taxonomy });
    resetPoster();
    const ok = await generatePoster();
    if (ok) {
      trackEvent("visual_synthesis_completed", "Creation", { status: "success" });
      toast.success("VISUAL ASSET SYNTHESIZED");
    } else {
      trackEvent("visual_synthesis_failed", "Error", { status: "failed" });
      toast.error("REPRODUCTION FAILED");
    }
  };

  const handleDeploy = async (status: "Published" | "Scheduled" = "Published") => {
    if (!productName || !generatedContent) return toast.error("Generate content first.");
    trackEvent("deployment_initiated", "Deployment", { status, platform });
    setIsDeploying(true);
    setActiveStep(4);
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

      // Save to localStorage for the Archives/Posts list
      const existing = JSON.parse(localStorage.getItem("sidaz_local_posts") || "[]");
      const localizedPost = { ...data.post, projectId: activeProjectId };
      localStorage.setItem("sidaz_local_posts", JSON.stringify([localizedPost, ...existing]));

      trackEvent("deployment_successful", "Deployment", { status, postId: data.post?.id });
      toast.success(data.message.toUpperCase());
      setActiveStep(5);
      if (status === "Scheduled") setIsModalOpen(false);
    } catch (err: any) {
      trackEvent("deployment_failed", "Error", { errorMessage: err.message });
      toast.error(err.message.toUpperCase());
    } finally {
      setIsDeploying(false);
    }
  };

  const copy = (text: string, type: "caption" | "image" = "caption") => {
    navigator.clipboard.writeText(text);
    trackEvent("copy_to_clipboard", "Interaction", { type });
    toast.success("CONTENT COPIED");
  };

  const categories = [
    { id: "Software / Tech", icon: Zap, label: "Software" },
    { id: "Food & Beverage", icon: Coffee, label: "Food" },
    { id: "Health & Beauty", icon: Smile, label: "Beauty" },
    { id: "Fashion / Apparel", icon: ShoppingBag, label: "Fashion" },
    { id: "Real Estate", icon: Home, label: "Real Estate" },
    { id: "Automotive", icon: Car, label: "Auto" },
    { id: "Financial Services", icon: DollarSign, label: "Finance" },
    { id: "Other", icon: Briefcase, label: "Other" },
  ];

  const tabs: { id: string; label: string; icon: any; locked: boolean }[] = [
    { id: "text", label: "Text & Script", icon: FileText, locked: false },
    { id: "image", label: "Image Gen", icon: ImageIcon, locked: false },
    { id: "video", label: "Video Gen", icon: Film, locked: true },
  ];

  return (
    <div className="space-y-12 pb-20">
      {/* ─── Workflow Pipeline Stepper ─── */}
      <div className="bg-[#121212] border border-[#1f1f1f] rounded-2xl p-6 md:p-10 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#1f1f1f]">
          <div 
            className="h-full bg-primary transition-all duration-700 ease-in-out shadow-[0_0_15px_rgba(223,255,0,0.5)]" 
            style={{ width: `${((activeStep - 1) / (steps.length - 1)) * 100}%` }} 
          />
        </div>
        <div className="flex items-center justify-between relative z-10 w-full overflow-x-auto pb-4 custom-scrollbar">
          {steps.map((step, idx) => {
            const isCompleted = step.id < activeStep;
            const isCurrent = step.id === activeStep;

            return (
              <React.Fragment key={step.id}>
                <div 
                  onClick={() => step.id < activeStep && setActiveStep(step.id)}
                  className={`flex flex-col items-center min-w-[120px] gap-3 relative transition-all ${isCompleted ? "cursor-pointer group hover:scale-105" : ""}`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-xl z-20 ${
                    isCompleted 
                      ? "bg-primary border-primary text-black" 
                      : isCurrent 
                        ? "bg-[#1a1a1a] border-primary text-primary shadow-[0_0_20px_rgba(223,255,0,0.2)]" 
                        : "bg-black border-[#2e2e2e] text-[#555555]"
                  }`}>
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <span className="font-black font-mono text-sm">{step.id}</span>}
                  </div>
                  <div className="text-center">
                    <p className={`text-[11px] font-black tracking-widest uppercase transition-colors ${
                      isCompleted || isCurrent ? "text-white" : "text-[#555555]"
                    }`}>{step.label}</p>
                    <p className={`text-[9px] uppercase tracking-widest font-bold mt-1 transition-colors ${
                      isCompleted ? "text-primary/70" : isCurrent ? "text-primary/50" : "text-[#333333]"
                    }`}>{step.desc}</p>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div className="flex-1 min-w-[30px] hidden md:flex items-center justify-center">
                    <ArrowRight className={`w-4 h-4 ${isCompleted ? "text-primary/50" : "text-[#2e2e2e]"}`} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {activeStep === 5 ? (
         <div className="min-h-[500px] border border-primary/20 bg-[#121212] rounded-[32px] flex flex-col items-center justify-center p-12 text-center shadow-[0_0_50px_rgba(223,255,0,0.05)] animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-50" />
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 blur-[100px] rounded-full" />
            
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-8 relative z-10 border border-primary/20 shadow-[0_0_30px_rgba(223,255,0,0.2)]">
               <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center animate-pulse">
                  <CheckCircle className="w-8 h-8 text-black" />
               </div>
            </div>

            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-4 relative z-10">Deployment Verified</h3>
            <p className="text-sm text-[#888888] mb-10 max-w-sm leading-relaxed relative z-10">
              Your node sequence has been successfully injected into the network. Telemetry signals are now active.
            </p>

            <div className="flex flex-col w-full max-w-xs gap-4 relative z-10">
              <Link 
                href="/analytics" 
                className="h-14 flex flex-1 items-center justify-center bg-primary text-black font-black uppercase tracking-widest text-[11px] rounded-xl shadow-[0_0_20px_rgba(223,255,0,0.3)] hover:scale-105 transition-all"
              >
                Engage Telemetry <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <Link 
                href="/campaigns" 
                className="h-14 flex flex-1 items-center justify-center bg-[#1a1a1a] border border-[#2e2e2e] text-white font-black uppercase tracking-widest text-[11px] rounded-xl hover:border-primary/50 transition-all"
              >
                View Network Hub
              </Link>
              <button 
                onClick={() => { 
                  trackEvent("initialize_new_node", "Interaction", {});
                  reset(); 
                  setActiveStep(1); 
                }}
                className="mt-6 text-[10px] text-[#555555] font-black uppercase tracking-widest hover:text-white transition-colors"
              >
                Initialize New Node +
              </button>
            </div>
         </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Configuration Panel */}
        <div className="premium-card p-10 lg:sticky lg:top-24 border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent shadow-2xl">
          <div className="space-y-1.5 mb-10 border-l-2 border-primary/30 pl-5">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Configuration</h3>
            <p className="text-lg font-black text-white tracking-tight uppercase leading-none">Creative Synthesis Node</p>
          </div>

          <div className="space-y-8">
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1">Subject Name</label>
              <input
                className="w-full bg-black/40 border border-white/5 rounded-xl h-14 px-5 text-white text-sm outline-none focus:border-primary/40 focus:bg-black/60 transition-all font-medium placeholder:text-white/10"
                placeholder="Product, brand or campaign..."
                value={productName}
                onChange={(e) => setField("productName", e.target.value)}
              />
            </div>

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

            <div className="space-y-3">
              <label className="text-[10px] font-black text-white/20 tracking-[0.15em] uppercase pl-1">Product Category</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categories.map((cat) => {
                  const CatIcon = cat.icon;
                  const isActive = taxonomy === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setField("taxonomy", cat.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-2 group/cat ${
                        isActive 
                          ? "bg-primary/20 border-primary/40 text-primary shadow-[0_0_20px_rgba(0,102,255,0.15)] scale-[1.02]" 
                          : "bg-black/40 border-white/5 text-white/30 hover:border-white/10 hover:text-white/60"
                      }`}
                    >
                      <CatIcon className={`w-4 h-4 ${isActive ? "text-primary" : "group-hover/cat:text-primary transition-colors"}`} />
                      <span className="text-[8px] font-black uppercase tracking-widest">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-primary tracking-[0.2em] uppercase flex items-center gap-2 pl-1">
                <Sparkles className="w-3 h-3" /> Human Resonance Layer
              </label>
              <textarea
                className="w-full p-5 rounded-xl border border-primary/20 bg-primary/[0.03] text-white text-sm min-h-[100px] outline-none focus:border-primary/50 focus:bg-primary/[0.05] transition-all resize-none placeholder:text-white/10 font-medium"
                placeholder="Add a real-life detail or story context to bypass &apos;AI-isms&apos;..."
                value={storyContext}
                onChange={(e) => setField("storyContext", e.target.value)}
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="group relative w-full h-16 bg-primary text-black text-xs font-black tracking-[0.2em] uppercase rounded-xl transition-all hover:scale-[1.01] active:translate-y-1 shadow-lg"
              >
                <span className="relative z-10">{isGenerating ? "Synthesizing Node..." : "Launch Text Synthesis"}</span>
              </button>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={handleGeneratePoster} disabled={isGeneratingPoster} className="h-14 bg-white/[0.03] border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/50 hover:text-white hover:bg-white/10 transition-all">
                  {isGeneratingPoster ? "Rendering..." : "Visual Asset"}
                </button>
                <button onClick={handleGenerateScript} disabled={isGeneratingScript} className="h-14 bg-white/[0.03] border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/50 hover:text-white hover:bg-white/10 transition-all">
                  {isGeneratingScript ? "Logic Flow..." : "Video Script"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Output Panel */}
        <div className="space-y-0 relative">
          <div className="flex items-center gap-1 border border-white/5 rounded-2xl p-1.5 bg-white/[0.02] mb-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (!tab.locked) {
                      trackEvent("switch_tab", "Interaction", { tabId: tab.id });
                      setActiveTab(tab.id as any);
                    }
                  }}
                  className={`flex-1 flex items-center justify-center gap-3 h-12 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all relative ${
                    activeTab === tab.id ? "bg-white/10 text-white shadow-inner" : tab.locked ? "text-white/10 cursor-not-allowed" : "text-white/30 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {tab.label}
                  {tab.locked && <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />}
                </button>
              );
            })}
          </div>

          {activeTab === "text" && (
            <div className="space-y-8">
              {isGenerating ? <LoadingCard label="Synthesizing Intelligence..." /> : !generatedContent ? (
                <div className="h-64 border border-dashed border-white/5 rounded-[32px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                   <FileText className="w-10 h-10 text-white/5 mb-4" />
                   <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em]">Initialise Configuration to generate</p>
                </div>
              ) : (
                <div className="premium-card p-0 overflow-hidden border-white/5 bg-[#111827] shadow-3xl animate-in fade-in slide-in-from-right-10 duration-700">
                  {generatedContent.imageUrl && (
                    <div className="relative aspect-video border-b border-white/5 bg-black">
                      <img src={generatedContent.imageUrl} alt="Asset" className="w-full h-full object-cover opacity-60" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
                    </div>
                  )}
                  <div className="p-10 space-y-8">
                     <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="text-[9px] font-black text-[#00FFCD] uppercase tracking-[0.3em]">Verified Narrative</h4>
                          <h4 className="text-[16px] font-black text-white uppercase tracking-tight">Handcrafted Synthesis</h4>
                        </div>
                        <button className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/30 hover:text-white transition-all" onClick={() => copy(generatedContent.caption, "caption")}>
                           <Copy className="w-4 h-4" />
                        </button>
                     </div>
                     <p className="text-[15px] font-medium leading-[1.7] text-white/90 selection:bg-[#00FFCD]/30">{generatedContent.caption}</p>
                     <div className="flex flex-wrap gap-2">
                        {(generatedContent.hashtags || []).map(t => <span key={t} className="px-3 py-1 bg-white/[0.02] border border-white/5 rounded-lg text-[9px] font-black text-white/20 uppercase tracking-widest">{t}</span>)}
                     </div>
                  </div>
                  <div className="px-10 pb-10 grid grid-cols-2 gap-5">
                     <button onClick={() => setIsModalOpen(true)} className="h-16 rounded-2xl border border-white/5 bg-white/[0.02] text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-3">
                        <Calendar className="w-4 h-4 text-primary" /> Schedule Job
                     </button>
                     <button 
                        onClick={() => handleDeploy("Published")}
                        disabled={isDeploying}
                        className="h-16 rounded-2xl bg-[#00FFCD] text-black text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_15px_40px_rgba(0,255,205,0.25)] hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                      >
                        {isDeploying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Deploy Stream
                     </button>
                  </div>
                </div>
              )}

              {videoScript && (
                 <div className="premium-card p-10 space-y-8 border-white/5 bg-gradient-to-tr from-[#111827] to-transparent">
                    <div className="flex items-center justify-between">
                       <h4 className="text-[11px] font-black text-[#00FFCD] uppercase tracking-[0.2em] flex items-center gap-3">
                          <Clapperboard className="w-4 h-4" /> Neural Script Matrix
                       </h4>
                       <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">{videoScript.durationEstimate}</span>
                    </div>
                    <textarea 
                      className="w-full bg-black/40 border border-white/5 rounded-2xl p-6 text-sm text-white/60 min-h-[300px] font-mono leading-relaxed outline-none focus:border-primary/20 transition-all"
                      value={editableScript}
                      onChange={(e) => setEditableScript(e.target.value)}
                    />
                 </div>
              )}
            </div>
          )}

          {activeTab === "image" && (
            <div className="space-y-8">
               {isGeneratingPoster ? <LoadingCard label="Synthesizing Visuals..." /> : !generatedPoster ? (
                 <div className="h-96 border border-dashed border-white/5 rounded-[40px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                    <ImageIcon className="w-12 h-12 text-white/5 mb-4" />
                    <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em]">Await Configuration Signal</p>
                 </div>
               ) : (
                 <div className="premium-card p-0 overflow-hidden border-white/5 shadow-3xl bg-[#111827] animate-in zoom-in-95 duration-1000">
                    <div className="relative group aspect-square">
                       <img src={generatedPoster.url} alt="Synth" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105" />
                       <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
                       <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-xl border border-white/5 rounded-full">
                          <p className="text-[10px] font-black text-[#00FFCD] uppercase tracking-widest">Model: FLUX.1 - PRO</p>
                       </div>
                       <div className="absolute bottom-10 left-10 right-10 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-700">
                          <h5 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Neural Vision String</h5>
                          <p className="text-xs italic text-white/80 leading-relaxed font-medium line-clamp-4">&quot;{generatedPoster.revisedPrompt}&quot;</p>
                       </div>
                    </div>
                    <div className="p-10 flex items-center justify-between">
                       <div className="flex gap-4">
                          <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[9px] font-black text-white/30 uppercase tracking-widest">1024 x 1024</div>
                          <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[9px] font-black text-[#00FFCD] uppercase tracking-widest animate-pulse">Neural Render</div>
                       </div>
                       <div className="flex gap-3">
                          <button className="h-12 w-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/40" onClick={() => copy(generatedPoster.url, "image")}>
                             <Copy className="w-4 h-4" />
                          </button>
                          <button className="h-12 px-8 rounded-xl bg-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all" onClick={() => window.open(generatedPoster.url, "_blank")}>
                             View High-Res
                          </button>
                       </div>
                    </div>
                 </div>
               )}
            </div>
          )}

          {activeTab === "video" && <ComingSoonCard icon={Film} title="Motion Synthesis" bullets={["Neural Frame Generation", "Real-time Lip Sync", "Autonomous Color Grading"]} />}
        </div>
      </div>
      )}

      <SettingsModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Cluster Scheduling"
        footer={(
          <div className="flex gap-4 w-full">
            <button className="flex-1 h-14 rounded-xl border border-white/5 text-[10px] font-black text-white/30 uppercase tracking-widest" onClick={() => setIsModalOpen(false)}>Abort</button>
            <button 
              className="flex-1 h-14 rounded-xl bg-primary text-black text-[10px] font-black uppercase tracking-widest shadow-lg" 
              onClick={() => handleDeploy("Scheduled")}
              disabled={!scheduledDate}
            >
              Confirm Job
            </button>
          </div>
        )}
      >
         <div className="space-y-6 py-4">
            <div className="space-y-3">
               <label className="text-[10px] font-black text-white/20 tracking-widest uppercase pl-2">Node Activation Time</label>
               <input 
                 type="datetime-local" 
                 value={scheduledDate}
                 onChange={(e) => setScheduledDate(e.target.value)}
                 className="w-full h-16 bg-black/40 border border-white/5 rounded-2xl px-6 text-white text-sm outline-none focus:border-primary/40 transition-all" 
               />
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
