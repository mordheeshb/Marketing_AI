"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  PlusCircle, 
  Files, 
  BarChart, 
  Settings, 
  Zap,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Create Post", href: "/create", icon: PlusCircle },
  { name: "Campaigns", href: "/campaigns", icon: Files },
  { name: "Reports", href: "/reports", icon: BarChart },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (val: boolean) => void;
}

export const Sidebar = ({ isSidebarOpen = true, setIsSidebarOpen }: SidebarProps) => {
  const pathname = usePathname();

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-[var(--card)] border-r border-[var(--border)] flex flex-col z-50 transition-all duration-300 ${isSidebarOpen ? "w-64" : "w-20"}`}>
      {setIsSidebarOpen && (
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute top-10 -right-3 z-50 w-6 h-6 bg-white border border-[var(--border)] rounded-full flex items-center justify-center shadow-md text-black hover:bg-neutral-200 transition-colors"
        >
          {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
      
      <div className={`p-8 pb-10 flex items-center relative z-10 ${isSidebarOpen ? "gap-3" : "justify-center px-0"} overflow-hidden`}>
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 flex-shrink-0 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(0,102,255,0.4)] border border-white/20 group-hover:scale-110 transition-transform duration-300">
            <Zap className="text-white w-5 h-5 fill-white" />
          </div>
          {isSidebarOpen && (
            <span className="text-xl font-bold tracking-tight text-white group-hover:text-primary transition-colors whitespace-nowrap">
              SIDAZ-M
            </span>
          )}
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 relative z-10 overflow-hidden">
        {isSidebarOpen && (
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 px-4 mb-4 whitespace-nowrap">Core Platform</p>
        )}
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3.5 py-3 rounded-[var(--radius)] transition-all duration-200 group border ${
                isActive 
                  ? "bg-white/10 text-white border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]" 
                  : "text-white/40 hover:bg-white/5 hover:text-white border-transparent"
              } ${isSidebarOpen ? "px-4" : "justify-center px-0"}`}
            >
              <div className={`flex-shrink-0 transition-colors ${isActive ? "text-primary" : "group-hover:text-primary"}`}>
                <Icon className={isActive ? "w-4.5 h-4.5" : "w-4 h-4"} />
              </div>
              {isSidebarOpen && <span className={`text-[13px] font-bold tracking-tight whitespace-nowrap ${isActive ? "text-white" : "text-white/60 group-hover:text-white"}`}>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className={`p-6 mt-auto relative z-10 flex flex-col overflow-hidden ${isSidebarOpen ? "" : "items-center px-2"}`}>
        {isSidebarOpen && (
          <div className="bg-white/[0.03] p-6 rounded-[var(--radius)] border border-white/5 text-white relative overflow-hidden shadow-inner hover:bg-white/[0.04] transition-colors mb-6">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 blur-3xl rounded-full -mr-12 -mt-12" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#00FFD1] mb-2 whitespace-nowrap">Platform Status</p>
            <h4 className="font-bold text-[13px] mb-4 tracking-tight leading-loose text-white/90">Enterprise velocity <br/>is active.</h4>
            <button className="w-full py-2.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-lg transition-all hover:bg-neutral-200 active:scale-95 whitespace-nowrap">
              VIEW TIERS
            </button>
          </div>
        )}
        
        <div className={`pt-6 border-t border-white/5 flex items-center justify-between w-full ${isSidebarOpen ? "mt-0" : "flex-col gap-4 mt-auto border-t-0"}`}>
           <div className={`flex items-center gap-3 cursor-pointer group ${isSidebarOpen ? "" : "justify-center"}`}>
              <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-black text-primary transition-all group-hover:scale-105 shadow-[0_0_15px_rgba(0,102,255,0.2)]">
                 AF
              </div>
              {isSidebarOpen && (
                <div className="space-y-0.5 whitespace-nowrap">
                   <p className="text-xs font-bold text-white transition-colors group-hover:text-primary">Alex Forge</p>
                   <p className="text-[10px] text-white/30 font-bold tracking-tight">Executive Tier</p>
                </div>
              )}
           </div>
           <div className={`flex gap-3 ${isSidebarOpen ? "" : "flex-col items-center pb-2"}`}>
              <button title="Settings" className="p-2 hover:bg-white/5 rounded-lg transition-colors"><Settings className="w-4 h-4 text-white/20 hover:text-white" /></button>
              <button 
                title="Logout" 
                onClick={() => {
                  document.cookie = "sidaz_session=; path=/; max-age=0";
                  document.cookie = "sidaz_role=; path=/; max-age=0";
                  window.location.href = "/login";
                }}
                className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group/logout"
              >
                <LogOut className="w-4 h-4 text-white/20 group-hover/logout:text-red-400" />
              </button>
           </div>
        </div>
      </div>
    </aside>
  );
};
