"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { 
  Home, 
  PlusCircle, 
  Target,
  Files, 
  BarChart2, 
  Settings, 
  Zap,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
} from "lucide-react";

interface SidebarProps {
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (val: boolean) => void;
}

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Create Node", href: "/create", icon: PlusCircle },
  { name: "Campaigns", href: "/campaigns", icon: Target },
  { name: "Archive", href: "/posts", icon: Files },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export const Sidebar = ({ isSidebarOpen = true, setIsSidebarOpen }: SidebarProps) => {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-[#020617] border-r border-slate-800/40 flex flex-col z-50 transition-all duration-300 ease-in-out ${isSidebarOpen ? "w-64" : "w-20"}`}>
      
      {/* Brand Section */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800/40">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-[#6366f1] rounded-lg flex items-center justify-center transition-all group-hover:shadow-[0_0_20px_rgba(99,102,241,0.5)] active:scale-95 shadow-lg">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          {isSidebarOpen && (
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-tighter text-white uppercase leading-none">
                Sidaz-M
              </span>
              <span className="text-[9px] font-bold text-[#6366f1] uppercase tracking-widest mt-0.5 animate-pulse">
                Core Engine
              </span>
            </div>
          )}
        </Link>
        
        {isSidebarOpen && setIsSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="ml-auto w-7 h-7 flex items-center justify-center rounded-md border border-slate-800 text-slate-500 hover:text-white hover:bg-slate-800 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6 px-3 flex flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? "sidebar-link-active" : ""} ${!isSidebarOpen ? "justify-center px-0" : ""}`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
              {isSidebarOpen && <span>{item.name}</span>}
              {!isSidebarOpen && isActive && <div className="absolute left-0 w-1 h-6 bg-[#6366f1] rounded-r-sm shadow-[0_0_10px_rgba(99,102,241,1)]" />}
            </Link>
          );
        })}
      </div>

      {!isSidebarOpen && setIsSidebarOpen && (
        <div className="h-16 flex items-center justify-center border-t border-slate-800/40">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-800 text-slate-500 hover:text-white hover:bg-slate-800 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* User / Footer Section */}
      <div className="p-3 border-t border-slate-800/40 bg-slate-950/20">
        <div className={`p-3 rounded-xl border border-slate-800/60 bg-slate-900/40 flex items-center gap-3 ${!isSidebarOpen ? "justify-center" : ""}`}>
          <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
             <User className="w-5 h-5 text-slate-400" />
          </div>
          {isSidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{session?.user?.name || "Operative"}</p>
              <p className="text-[10px] font-medium text-slate-500 truncate">{session?.user?.email || "Offline"}</p>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => signOut({ callbackUrl: "/login" })}
          className={`mt-3 w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-[11px] font-bold text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition-all group ${!isSidebarOpen ? "justify-center" : ""}`}
        >
          <LogOut className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          {isSidebarOpen && <span className="uppercase tracking-[0.2em]">Terminate Session</span>}
        </button>
      </div>
    </aside>
  );
};


