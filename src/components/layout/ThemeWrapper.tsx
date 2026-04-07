"use client";

import React from "react";
import { usePathname } from "next/navigation";

export function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Define themes based on current route context
  let themeClass = ""; 
  
  // The 'Charcoal Executive' is the default theme (no class needed, uses root vars).
  if (pathname?.startsWith("/create")) {
    themeClass = "theme-indigo";
  } else if (pathname?.startsWith("/analytics")) {
    themeClass = "theme-indigo";
  } else if (pathname?.startsWith("/settings")) {
    themeClass = "theme-obsidian";
  }
  // Posts maintains Charcoal but we could apply a specialized class here if needed.

  return (
    <div className={`${themeClass} min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-500`}>
      {children}
    </div>
  );
}
