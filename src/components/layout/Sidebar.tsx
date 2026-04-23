"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useGenerator } from "@/hooks/useGenerator";
import { 
  Home, 
  PlusCircle, 
  Target,
  Files, 
  BarChart2, 
  Settings, 
  LogOut,
  User,
  Layers,
  ChevronDown,
  UserPlus,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { toast } from "react-hot-toast";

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
  const { projects, activeProjectId, setActiveProject, addProject, inviteTeamMember } = useGenerator();

  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  const handleCreateProjectSubmit = () => {
    if (workspaceName.trim()) {
      addProject(workspaceName);
      toast.success("WORKSPACE INITIALIZED");
      setIsWorkspaceModalOpen(false);
      setWorkspaceName("");
    }
  };

  const handleInviteSubmit = async () => {
    if (inviteEmail.trim()) {
      setIsInviting(true);
      try {
        const res = await fetch("/api/invite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: inviteEmail, workspaceName: activeProject.name })
        });
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error || "Email transmission failed");

        inviteTeamMember(activeProject.id, inviteEmail);
        toast.success(`INVITE DISPATCHED TO ${inviteEmail.toUpperCase()}`);
        setIsInviteModalOpen(false);
        setInviteEmail("");
      } catch (err: any) {
        toast.error(err.message.toUpperCase());
      } finally {
        setIsInviting(false);
      }
    }
  };

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-[#050505] border-r border-[#1f1f1f] flex flex-col z-50 transition-all duration-300 ease-in-out ${isSidebarOpen ? "w-64" : "w-20"}`}>
      
      {/* Brand Section */}
      <div className="h-20 flex items-center px-6 border-b border-[#1f1f1f]">
        <Link href="/" className="flex items-center gap-3 group">
          {/* Logo mark — always visible */}
          <div className="w-10 h-10 flex items-center justify-center flex-shrink-0 transition-all group-hover:drop-shadow-[0_0_8px_rgba(223,255,0,0.7)]">
            <Image src="/logo.png" alt="SIDAZ-M" width={40} height={40} priority />
          </div>
          {isSidebarOpen && (
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-tighter text-white uppercase leading-none">
                Sidaz-M
              </span>
              <span className="text-[9px] font-bold text-[#DFFF00] uppercase tracking-widest mt-0.5 animate-pulse">
                Core Engine
              </span>
            </div>
          )}
        </Link>
        
        {isSidebarOpen && setIsSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="ml-auto w-7 h-7 flex items-center justify-center rounded-md border border-[#2e2e2e] text-[#555555] hover:text-white hover:bg-[#1a1a1a] transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Workspace Switcher */}
      <div className={`px-4 py-4 border-b border-[#1f1f1f] ${!isSidebarOpen && "flex justify-center"}`}>
         {isSidebarOpen ? (
           <div className="group relative">
             <button className="w-full flex items-center justify-between bg-[#121212] border border-[#2e2e2e] hover:border-primary/50 rounded-xl p-2 transition-all">
                <div className="flex items-center gap-3">
                   <div className="w-6 h-6 rounded-md flex items-center justify-center shadow-inner" style={{ backgroundColor: activeProject.color + '20', color: activeProject.color }}>
                      <Layers className="w-3.5 h-3.5" />
                   </div>
                   <div className="flex flex-col items-start truncate max-w-[120px]">
                      <span className="text-[10px] font-black uppercase text-white tracking-widest truncate w-full">{activeProject.name}</span>
                      <span className="text-[8px] text-[#555555] font-bold uppercase tracking-widest flex items-center gap-1 mt-0.5">
                        <User className="w-2.5 h-2.5" /> {(activeProject.team || []).length} Members
                      </span>
                   </div>
                </div>
                <ChevronDown className="w-4 h-4 text-[#555555] group-hover:text-primary transition-colors" />
             </button>

             {/* Dropdown (Hover driven for simplicity in sidebar) */}
             <div className="absolute top-12 left-0 w-full bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 p-2 space-y-1">
                <div className="px-3 py-2">
                   <p className="text-[8px] font-black tracking-[0.2em] uppercase text-[#555555] mb-2 border-b border-[#1f1f1f] pb-2">Select Cluster</p>
                   {projects.map(p => (
                     <button 
                       key={p.id}
                       onClick={() => { setActiveProject(p.id); toast.success(`CLUSTER SWITCHED: ${p.name.toUpperCase()}`); }}
                       className={`w-full text-left px-2 py-1.5 rounded-lg text-[9px] font-black tracking-widest uppercase transition-all flex items-center justify-between ${
                         p.id === activeProjectId ? "bg-primary/10 text-primary" : "text-[#555555] hover:text-white hover:bg-[#1a1a1a]"
                       }`}
                     >
                       <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                         <span className="truncate">{p.name}</span>
                       </div>
                       {(p.team || []).length > 1 && <span className="text-[8px] bg-white/5 px-1.5 rounded-md min-w-[16px] text-center">{(p.team || []).length}</span>}
                     </button>
                   ))}
                </div>
                <div className="h-px w-full bg-[#1f1f1f] my-1" />
                <button 
                  onClick={() => setIsInviteModalOpen(true)}
                  className="w-full text-left px-3 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase text-white bg-primary/10 hover:bg-primary hover:text-black transition-all flex items-center gap-2"
                >
                  <UserPlus className="w-3 h-3" /> Invite to Team
                </button>
                <button 
                  onClick={() => setIsWorkspaceModalOpen(true)}
                  className="w-full text-left px-3 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase text-[#555555] hover:text-white hover:bg-[#1a1a1a] transition-all flex items-center gap-2"
                >
                  <PlusCircle className="w-3 h-3" /> New Workspace
                </button>
             </div>
           </div>
         ) : (
           <div className="w-8 h-8 rounded-md flex items-center justify-center border border-[#1f1f1f] shadow-inner cursor-pointer hover:border-primary/50 transition-all" style={{ backgroundColor: activeProject.color + '20', color: activeProject.color }}>
              <Layers className="w-4 h-4" />
           </div>
         )}
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 px-3 flex flex-col gap-1 overflow-y-auto">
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
              {!isSidebarOpen && isActive && <div className="absolute left-0 w-1 h-6 bg-[#DFFF00] rounded-r-sm shadow-[0_0_10px_rgba(223,255,0,0.8)]" />}
            </Link>
          );
        })}
      </div>

      {!isSidebarOpen && setIsSidebarOpen && (
        <div className="h-16 flex items-center justify-center border-t border-[#1f1f1f]">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2e2e2e] text-[#555555] hover:text-white hover:bg-[#1a1a1a] transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* --- Workspace Modals --- */}
      {isWorkspaceModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#121212] border border-[#2e2e2e] rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">New Workspace</h3>
            <p className="text-xs text-[#555555] font-medium mb-6">Initialize a new isolated operational environment.</p>
            <input 
              type="text" 
              value={workspaceName} 
              onChange={(e) => setWorkspaceName(e.target.value)} 
              placeholder="e.g., Delta Protocol" 
              className="w-full h-12 bg-black border border-[#2e2e2e] text-white px-4 rounded-xl text-sm mb-6 outline-none focus:border-primary transition-colors"
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setIsWorkspaceModalOpen(false)} className="px-4 py-2 text-xs font-bold text-[#555555] hover:text-white transition-colors">CANCEL</button>
              <button onClick={handleCreateProjectSubmit} className="px-6 py-2 bg-primary text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:scale-105 transition-transform">Initialize</button>
            </div>
          </div>
        </div>
      )}

      {isInviteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#121212] border border-[#2e2e2e] rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">Invite Operator</h3>
            <p className="text-xs text-[#555555] font-medium mb-6">Dispatch invitation to current active workspace.</p>
            <input 
              type="email" 
              value={inviteEmail} 
              onChange={(e) => setInviteEmail(e.target.value)} 
              placeholder="operator@domain.com" 
              className="w-full h-12 bg-black border border-[#2e2e2e] text-white px-4 rounded-xl text-sm mb-6 outline-none focus:border-primary transition-colors"
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setIsInviteModalOpen(false)} 
                disabled={isInviting}
                className="px-4 py-2 text-xs font-bold text-[#555555] hover:text-white transition-colors disabled:opacity-50"
              >
                CANCEL
              </button>
              <button 
                onClick={handleInviteSubmit} 
                disabled={isInviting}
                className="px-6 py-2 bg-primary text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center min-w-[100px]"
              >
                {isInviting ? "Transmitting..." : "Dispatch"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User / Footer Section */}
      <div className="p-3 border-t border-[#1f1f1f] bg-[#0a0a0a]">
        <div className={`p-3 rounded-xl border border-[#1f1f1f] bg-[#121212] flex items-center gap-3 ${!isSidebarOpen ? "justify-center" : ""}`}>
          <div className="w-10 h-10 rounded-lg bg-[#1a1a1a] flex items-center justify-center shrink-0 border border-[#2e2e2e]">
             <User className="w-5 h-5 text-[#555555]" />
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


