"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { ThemeWrapper } from "@/components/layout/ThemeWrapper";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <ThemeWrapper>
      <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
      <div className={`${isSidebarOpen ? "pl-64" : "pl-20"} min-h-screen transition-all duration-300 ease-in-out`}>
        <Navbar isSidebarOpen={isSidebarOpen} />
        <main className="pt-20 px-6 pb-6 md:px-10 md:pb-10 lg:px-12 lg:pb-12">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </ThemeWrapper>
  );
}
