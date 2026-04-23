"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useGenerator } from "@/hooks/useGenerator";

interface LocalPost {
  id: number;
  title: string;
  platform: string;
  status: string;
  date: string;
  imageUrl?: string;
  content: string;
  projectId?: string;
}

export default function PostsPage() {
  const { activeProjectId, projects } = useGenerator();
  const [searchQuery, setSearchQuery] = useState("");
  const [localPosts, setLocalPosts] = useState<LocalPost[]>([]);

  const activeProject = projects.find(p => p.id === activeProjectId);

  useEffect(() => {
    const saved = localStorage.getItem("sidaz_local_posts");
    if (saved) {
      setLocalPosts(JSON.parse(saved));
    }
  }, []);

  const filtered = localPosts.filter((p) => {
    const matchesWorkspace = !activeProjectId || p.projectId === activeProjectId;
    const matchesSearch = p.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.platform?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesWorkspace && matchesSearch;
  });

  return (
    <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10 space-y-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-zinc-800 relative">
        <div className="space-y-3">
          <h1 className="text-4xl font-black text-white m-0 uppercase tracking-tighter flex items-center gap-4">
            Campaign Archives
            <span className="text-[10px] font-black px-3 py-1 bg-[#DFFF00]/10 border border-[#DFFF00]/20 rounded-full tracking-[0.2em] text-[#DFFF00] whitespace-nowrap">
              Workspace: {activeProject?.name || "Global"}
            </span>
          </h1>
          <p className="text-sm text-[#555555] font-medium uppercase tracking-[0.2em]">Historical database of synchronized narrative nodes.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/create">
            <button className="h-11 px-8 rounded-xl bg-primary text-black font-black uppercase tracking-widest text-[10px] shadow-[0_0_20px_rgba(223,255,0,0.2)] hover:scale-105 transition-all">
              Initialize Deployment
            </button>
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <input 
          type="text" 
          placeholder="Filter archives by subject, platform, or status code..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field h-14 pl-6 bg-black/20"
        />
        <div className="absolute right-6 top-1/2 -translate-y-1/2">
           <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Search Module</span>
        </div>
      </div>

      {/* Archives List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="h-64 border border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center p-8 bg-black/20">
             <div className="w-10 h-10 rounded-lg border border-zinc-800 flex items-center justify-center mb-6">
                <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full animate-pulse" />
             </div>
             <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">No matching records found in local storage node.</p>
          </div>
        ) : (
          <div className="bg-[#09090b] border border-[#1e1e21] rounded-xl overflow-hidden divide-y divide-[#1e1e21] shadow-2xl shadow-black/50">
            {filtered.map((post) => (
              <div key={post.id} className="flex items-center gap-10 p-8 group transition-colors hover:bg-zinc-800/10">
                {/* Thumbnail */}
                <div className="w-24 h-24 bg-zinc-950 border border-[#1e1e21] rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center transition-all group-hover:border-white">
                  {post.imageUrl ? (
                    <img src={post.imageUrl} alt="" className="w-full h-full object-cover transition-opacity" />
                  ) : (
                    <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">Static</span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-6">
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter m-0">{post.title}</h3>
                    <span className={`badge ${
                      post.status === "Published" ? "bg-white text-black border-white" : "text-zinc-600 border-[#1e1e21]"
                    }`}>
                      {post.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-12">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">Protocol</span>
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-tight">{post.platform}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">Timestamp</span>
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-tight">{post.date}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <button className="btn-ghost text-[10px] h-10 px-6 uppercase font-black tracking-widest">
                    Metadata
                  </button>
                  <Link href={`/posts/${post.id}`}>
                    <button className="btn-secondary text-[10px] h-10 px-8 uppercase font-black tracking-widest">
                      Visual Result
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

        )}
      </div>
    </div>
  );
}


