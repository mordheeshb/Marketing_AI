"use client";

import React, { useState, useEffect } from "react";
import { useGenerator } from "@/hooks/useGenerator";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Calendar, 
  BarChart3, 
  Target, 
  Layers,
  ChevronRight,
  TrendingUp,
  LayoutGrid,
  List
} from "lucide-react";
import { toast } from "react-hot-toast";

export default function CampaignsPage() {
  const { campaigns, addCampaign } = useGenerator();
  const [mounted, setMounted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return null;

  const handleAddCampaign = () => {
    if (!newCampaignName.trim()) return toast.error("Enter campaign name");
    addCampaign(newCampaignName);
    setNewCampaignName("");
    setIsAdding(false);
    toast.success("Campaign initialized.");
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12 space-y-12 animate-in fade-in duration-700">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-10 border-b border-zinc-800">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white m-0 uppercase flex items-center gap-4">
            Campaign Hub
            <span className="text-[10px] font-black px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full tracking-[0.2em] text-emerald-500">Active Ops</span>
          </h1>
          <p className="text-sm text-zinc-500 font-medium uppercase tracking-[0.2em]">Strategic Orchestration & Asset Management</p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded-lg p-1">
              <button 
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
              >
                <List className="w-4 h-4" />
              </button>
           </div>
           <button 
            onClick={() => setIsAdding(true)}
            className="btn-primary h-12 px-6 gap-3 text-[10px]"
           >
            <Plus className="w-4 h-4" /> NEW OPERATION
           </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Active Campaigns", value: campaigns.length, icon: Target, color: "text-blue-500" },
          { label: "Total Assets", value: "128", icon: Layers, color: "text-purple-500" },
          { label: "Avg. Engagement", value: "4.2%", icon: TrendingUp, color: "text-emerald-500" },
          { label: "Quarterly Reach", value: "1.2M", icon: BarChart3, color: "text-orange-500" },
        ].map((stat, i) => (
          <div key={i} className="industrial-card p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black text-white">{stat.value}</h3>
            </div>
            <div className={`p-3 rounded-xl bg-zinc-900/50 border border-zinc-800 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-[#6366f1] transition-colors" />
          <input 
            type="text" 
            placeholder="Search campaigns by name or tag..." 
            className="input-field pl-12 h-14"
          />
        </div>
        <button className="btn-secondary h-14 px-6 gap-3 text-[10px]">
          <Filter className="w-4 h-4" /> FILTERS
        </button>
      </div>

      {/* Campaigns Matrix */}
      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" : "space-y-4"}>
        {campaigns.map((camp) => (
          <div key={camp.id} className={`group cursor-pointer ${viewMode === 'grid' ? 'industrial-card p-0 overflow-hidden' : 'industrial-card p-4 flex items-center justify-between'}`}>
            {viewMode === 'grid' ? (
              <>
                <div className="h-32 bg-gradient-to-br from-zinc-900 to-black relative overflow-hidden p-8">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#6366f1]/10 rounded-full blur-3xl -mr-16 -mt-16" />
                  <div className="relative flex justify-between items-start">
                    <div className="flex items-center gap-2 px-2 py-1 bg-black/40 backdrop-blur-md border border-white/5 rounded-md">
                      <div className={`w-1.5 h-1.5 rounded-full ${camp.status === 'Active' ? 'bg-emerald-500' : 'bg-orange-500'} animate-pulse`} />
                      <span className="text-[8px] font-black text-white/60 uppercase tracking-widest">{camp.status}</span>
                    </div>
                    <button className="p-1.5 text-zinc-600 hover:text-white transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-white uppercase tracking-tight group-hover:text-[#6366f1] transition-colors">{camp.name}</h3>
                    <div className="flex items-center gap-4 text-[9px] font-bold text-zinc-600 uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {new Date(camp.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><Layers className="w-3 h-3" /> 12 Assets</span>
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-zinc-900 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-[#020617] bg-zinc-800 flex items-center justify-center text-[8px] font-black text-zinc-400">
                          {String.fromCharCode(64 + i)}
                        </div>
                      ))}
                    </div>
                    <button className="text-[9px] font-black text-[#6366f1] uppercase tracking-[0.2em] flex items-center gap-2 hover:gap-3 transition-all">
                      Open Controller <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              // List View
              <>
                <div className="flex items-center gap-6">
                  <div className={`w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center ${camp.status === 'Active' ? 'text-emerald-500' : 'text-orange-500'}`}>
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">{camp.name}</h3>
                    <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">{camp.id} · Created {new Date(camp.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-12">
                   <div className="hidden md:block text-center">
                      <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">Status</p>
                      <span className="text-[9px] font-black text-white uppercase tracking-tighter">{camp.status}</span>
                   </div>
                   <div className="hidden md:block text-center">
                      <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">Assets</p>
                      <span className="text-[9px] font-black text-white uppercase tracking-tighter">12</span>
                   </div>
                   <button className="p-2 text-zinc-600 hover:text-white transition-colors">
                      <ChevronRight className="w-5 h-5" />
                   </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Add Campaign Modal Overlay */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-xl p-4 animate-in fade-in duration-300">
          <div className="industrial-card w-full max-w-md p-12 !bg-[#0f172a]/95 border border-white/5 shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50" />
            
            <div className="space-y-2 mb-10">
              <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] m-0">Initialize Operation</h3>
              <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest">Create a new strategic container</p>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <span className="section-label">Operation Name</span>
                <input 
                  type="text" 
                  value={newCampaignName} 
                  onChange={(e) => setNewCampaignName(e.target.value)}
                  placeholder="e.g., Q2 Product Synthesis"
                  className="input-field h-14"
                  autoFocus
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="flex-1 btn-secondary h-14 px-6 text-[10px]"
                >
                  ABORT
                </button>
                <button 
                  onClick={handleAddCampaign}
                  className="flex-1 btn-primary h-14 px-6 text-[10px] bg-emerald-600 border-emerald-500 hover:bg-emerald-500"
                >
                  INITIALIZE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
