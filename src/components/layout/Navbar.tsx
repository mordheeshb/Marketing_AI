"use client";

import React, { useState, useEffect } from "react";
import { 
  Bell, 
  Search, 
  ChevronDown,
  Moon
} from "lucide-react";

export const Navbar = ({ isSidebarOpen = true }: { isSidebarOpen?: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 right-0 h-20 z-40 px-12 flex items-center justify-between transition-all duration-300 ${
        isScrolled ? "nav-glass" : "bg-transparent"
      } ${isSidebarOpen ? "left-64" : "left-20"}`}
    >
      <div className="flex-1 max-w-xl">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">
          COMMAND CENTER / <span className="text-white">ACTIVE</span>
        </p>
      </div>

      <div className="flex items-center gap-8">
        <nav className="flex items-center gap-2 border-r border-white/5 pr-8">
          <button className="p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-all relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-primary rounded-full shadow-sm" />
          </button>
          <button className="p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-all">
            <Moon className="w-4 h-4" />
          </button>
        </nav>

        <button className="flex items-center gap-3.5 p-1 pl-3 hover:bg-white/5 rounded-xl transition-all group border border-white/0 hover:border-white/5">
          <div className="text-right hidden sm:block">
            <p className="text-[11px] font-black text-white uppercase tracking-wider leading-none">Alex Forge</p>
          </div>
          <div className="relative">
            <div className="w-9 h-9 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-primary font-black text-[10px] shadow-sm group-hover:shadow-primary/5 transition-all">
              AF
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-[#09090B] rounded-full" />
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-white/20 group-hover:text-white/40 transition-colors" />
        </button>
      </div>
    </header>
  );
};
