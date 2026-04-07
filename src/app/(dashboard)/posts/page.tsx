"use client";

import React, { useState, useEffect } from "react";
import { 
  Search, MoreVertical as Filter, Camera as Instagram, MessageSquare as Twitter, 
  Briefcase as Linkedin, ArrowRight, 
  CheckCircle, 
  Sparkles, 
  Layout, 
  Share2, 
  Clock, 
  BarChart, 
  Bot,
  Type,
  Image as ImageIcon,
  ArrowUpRight as ExternalLink, Plus 
} from "lucide-react";
import Link from "next/link";

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="px-3 py-1 rounded-xl bg-white/[0.03] text-white/40 text-[10px] font-black uppercase tracking-[0.2em] border border-white/5">
    {children}
  </span>
);

interface LocalPost {
  id: number;
  title: string;
  platform: string;
  status: string;
  date: string;
  imageUrl?: string;
  content: string;
}

export default function PostsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [localPosts, setLocalPosts] = useState<LocalPost[]>([]);

  useEffect(() => {
    // Load posts from localStorage (Mock DB)
    const saved = localStorage.getItem("sidaz_local_posts");
    if (saved) {
      setLocalPosts(JSON.parse(saved));
    }
  }, []);

  const filtered = localPosts.filter(
    (p) =>
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.platform?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <Badge>Campaign Intelligence</Badge>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-none uppercase">Strategic Archives</h1>
          <p className="text-white/20 text-sm font-bold uppercase tracking-[0.3em] max-w-2xl leading-relaxed">
             Archive of active neural nodes and synchronised narrative streams.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/create">
            <button className="btn-primary h-14 px-8 gap-3 inline-flex items-center text-[10px] font-black uppercase tracking-widest shadow-lg">
              <Plus className="w-4 h-4" />
              Initialise Post
            </button>
          </Link>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
        <input 
          type="text" 
          placeholder="Search archives, platforms, or narratives..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#111827] border border-white/5 rounded-2xl h-16 pl-16 pr-6 text-white text-sm focus:border-primary/20 transition-all outline-none placeholder:text-white/10"
        />
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filtered.length === 0 ? (
          <div className="h-64 border border-dashed border-white/5 rounded-[32px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
             <Clock className="w-10 h-10 text-white/5 mb-4" />
             <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.3em]">No records found in current synthesis cycle.</p>
          </div>
        ) : filtered.map((post) => (
          <div key={post.id} className="premium-card p-6 flex flex-col md:flex-row items-center justify-between gap-8 group bg-gradient-to-r from-white/[0.02] to-transparent hover:border-primary/20 transition-all duration-500">
            <div className="flex items-center gap-6 w-full md:w-auto">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-black flex-shrink-0 border border-white/5">
                {post.imageUrl ? (
                   <img src={post.imageUrl} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all" />
                ) : (
                   <div className="w-full h-full flex items-center justify-center text-white/10 uppercase font-black text-[10px]">No Vis</div>
                )}
              </div>
              <div className="space-y-2">
                <h3 className="font-black text-white text-lg tracking-tight uppercase group-hover:text-primary transition-colors leading-none">{post.title}</h3>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/30">
                    {post.platform === "Instagram" && <Instagram className="w-3.5 h-3.5 text-primary" />}
                    {post.platform === "LinkedIn" && <Linkedin className="w-3.5 h-3.5 text-primary" />}
                    {post.platform === "Twitter" && <Twitter className="w-3.5 h-3.5 text-primary" />}
                    {post.platform}
                  </div>
                  <span className="w-1 h-1 bg-white/10 rounded-full" />
                  <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/30">
                    <Clock className="w-3.5 h-3.5" />
                    {post.date}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
              <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                post.status === "Published" ? "bg-[#00FFD1]/10 text-[#00FFD1] border-[#00FFD1]/20" : 
                post.status === "Scheduled" ? "bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/20" : "bg-transparent text-white/20 border-white/5"
              }`}>
                {post.status === "Published" ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                {post.status}
              </div>
              
              <div className="flex items-center gap-4">
                <button className="h-12 px-6 rounded-xl border border-white/5 text-[9px] font-black text-white/40 hover:text-white transition-all uppercase tracking-widest">
                  Analytic Log
                </button>
                <Link href="/create">
                   <button className="h-12 w-12 flex items-center justify-center bg-white/5 border border-white/5 rounded-xl text-white/20 hover:text-white transition-all group-hover:bg-primary/10">
                     <ExternalLink className="w-4 h-4" />
                   </button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
