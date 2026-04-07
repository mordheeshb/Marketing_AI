"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeWrapper } from "@/components/layout/ThemeWrapper";
import { Navbar } from "@/components/layout/Navbar";
import {
  LayoutDashboard,
  Building2,
  Users,
  DollarSign,
  Settings,
  LogOut,
  Zap,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";

const adminNavItems = [
  { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Companies", href: "/admin/companies", icon: Building2 },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Revenue", href: "/admin/revenue", icon: DollarSign },
  { name: "System Config", href: "/admin/config", icon: Settings },
];

function AdminSidebar({ isSidebarOpen, setIsSidebarOpen }: { isSidebarOpen: boolean; setIsSidebarOpen: (v: boolean) => void }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-[#0A0A0F] border-r border-red-500/10 flex flex-col z-50 transition-all duration-300 ${isSidebarOpen ? "w-64" : "w-20"}`}>
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="absolute top-10 -right-3 z-50 w-6 h-6 bg-red-500 border border-red-400 rounded-full flex items-center justify-center shadow-md text-white hover:bg-red-600 transition-colors"
      >
        {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {/* Logo */}
      <div className={`p-8 pb-6 flex items-center relative z-10 ${isSidebarOpen ? "gap-3" : "justify-center px-0"} overflow-hidden`}>
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <div className="w-9 h-9 flex-shrink-0 bg-red-500/20 border border-red-500/40 rounded-xl flex items-center justify-center">
            <ShieldAlert className="text-red-400 w-5 h-5" />
          </div>
          {isSidebarOpen && (
            <div className="whitespace-nowrap">
              <span className="text-sm font-bold tracking-tight text-white block">SIDAZ-M</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">Admin Control</span>
            </div>
          )}
        </Link>
      </div>

      {/* Admin Badge */}
      {isSidebarOpen && (
        <div className="mx-4 mb-4 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">Oversight Mode Active</span>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1 relative z-10 overflow-hidden">
        {isSidebarOpen && (
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 px-4 mb-4 whitespace-nowrap">Admin Modules</p>
        )}
        {adminNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3.5 py-2.5 rounded-[var(--radius)] transition-colors group border ${
                isActive
                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                  : "text-white/40 hover:bg-white/5 hover:text-white border-transparent"
              } ${isSidebarOpen ? "px-4" : "justify-center px-0"}`}
            >
              <div className={`flex-shrink-0 ${isActive ? "text-red-400" : "group-hover:text-red-400"}`}>
                <Icon className="w-4 h-4" />
              </div>
              {isSidebarOpen && <span className="text-[13px] font-semibold tracking-tight whitespace-nowrap">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className={`p-6 mt-auto relative z-10 border-t border-red-500/10 ${isSidebarOpen ? "" : "flex flex-col items-center gap-4"}`}>
        <div className={`flex items-center gap-3 ${isSidebarOpen ? "justify-between" : "flex-col"}`}>
          {isSidebarOpen && (
            <div>
              <p className="text-xs font-bold text-white">Admin</p>
              <p className="text-[10px] text-red-400/60 font-bold uppercase tracking-widest">admin@sidaz.ai</p>
            </div>
          )}
          <button
            onClick={() => router.push("/login")}
            title="Exit Admin Mode"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors text-[10px] font-bold uppercase tracking-widest"
          >
            <LogOut className="w-4 h-4" />
            {isSidebarOpen && "Exit"}
          </button>
        </div>
      </div>
    </aside>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <ThemeWrapper>
      <AdminSidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
      <div className={`${isSidebarOpen ? "pl-64" : "pl-20"} min-h-screen transition-all duration-300`}>
        <Navbar isSidebarOpen={isSidebarOpen} />
        <main className="pt-20 p-8 lg:p-12">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </ThemeWrapper>
  );
}
