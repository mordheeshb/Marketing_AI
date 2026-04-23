"use client";

import React, { useEffect } from "react";
import { useGenerator } from "@/hooks/useGenerator";

export function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const { projects, activeProjectId } = useGenerator();
  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  useEffect(() => {
    const root = document.documentElement;
    if (activeProject?.color) {
      root.style.setProperty("--primary", activeProject.color);
    }
  }, [activeProject]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
      {children}
    </div>
  );
}

