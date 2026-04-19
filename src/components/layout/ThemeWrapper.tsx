"use client";

import React, { useEffect } from "react";
import { useGenerator } from "@/hooks/useGenerator";

export function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const { primaryColor, secondaryColor } = useGenerator();

  useEffect(() => {
    const root = document.documentElement;
    if (primaryColor) root.style.setProperty("--brand", primaryColor);
    if (secondaryColor) root.style.setProperty("--success", secondaryColor);
  }, [primaryColor, secondaryColor]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
      {children}
    </div>
  );
}

