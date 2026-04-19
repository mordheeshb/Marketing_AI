"use client";

import React, { useState, useEffect } from "react";
import { Bell, Search, Settings } from "lucide-react";
import { useSession } from "next-auth/react";

export const Navbar = ({ isSidebarOpen = true }: { isSidebarOpen?: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 right-0 h-20 z-40 px-6 flex items-center justify-between transition-all duration-300 ease-in-out border-b border-slate-800/60 bg-[#0f172a]/80 backdrop-blur-xl ${
        isScrolled ? "bg-[#0f172a]" : ""
      } ${isSidebarOpen ? "left-64" : "left-20"}`}
    >
      <div className="flex items-center gap-2 group cursor-default">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Network</span>
        <span className="text-slate-700 text-xs">/</span>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Operational Node</span>
      </div>

      <div className="flex items-center gap-6">
        {/* User Node Removed */}
      </div>

    </header>

  );
};

