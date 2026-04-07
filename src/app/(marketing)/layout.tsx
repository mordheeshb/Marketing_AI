"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Menu, X, ArrowRight } from "lucide-react";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-primary/20 font-sans">
      {/* Professional SaaS Navigation */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? "nav-glass py-3" 
            : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center shadow-sm transition-all duration-300 group-hover:shadow-primary/20 group-hover:-translate-y-0.5">
              <Zap className="text-white w-5 h-5 fill-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white group-hover:text-primary transition-colors">
              SIDAZ-M
            </span>
          </Link>

          {/* Desktop Nav: Linear-Style */}
          <div className="hidden md:flex items-center gap-8">
            {["Platform", "Solutions", "Pricing", "Company"].map((item) => (
              <Link 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-[13px] font-medium text-white/50 hover:text-white transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-[13px] font-medium text-white/50 hover:text-white transition-colors px-4"
            >
              Sign in
            </Link>
            <Link 
              href="/signup" 
              className="btn-primary"
            >
              Sign Up
              <ArrowRight className="w-3.5 h-3.5 ml-2 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button 
            className="md:hidden p-2 text-white/40 hover:text-white transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu: Clean Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-0 z-40 bg-[var(--background)] pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col gap-8">
              {["Platform", "Solutions", "Pricing", "Company"].map((item) => (
                <Link 
                  key={item} 
                  href={`#${item.toLowerCase()}`} 
                  className="text-2xl font-bold text-white/60 hover:text-white transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item}
                </Link>
              ))}
              <hr className="border-white/5" />
              <Link 
                href="/signup" 
                className="btn-primary w-full py-4 text-base"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <main className="relative">
        {children}
      </main>

      {/* Modern Professional Footer */}
      <footer className="bg-[var(--card)] py-24 px-6 border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-16">
          <div className="space-y-6 max-w-xs">
            <div className="flex items-center gap-2.5">
               <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Zap className="text-white w-4 h-4 fill-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">SIDAZ-M</span>
            </div>
            <p className="text-white/40 text-sm font-medium leading-relaxed">
              Precision-engineered AI automation for high-growth marketing teams. Built for scale.
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-16 md:gap-24">
            {[
              { title: "Product", links: ["Features", "Security", "Roadmap"] },
              { title: "Company", links: ["About", "Careers", "Contact"] },
              { title: "Legal", links: ["Privacy", "Terms", "Cookie Policy"] },
            ].map((col) => (
              <div key={col.title} className="space-y-4">
                <h4 className="text-[13px] font-bold text-white uppercase tracking-wider">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map(link => (
                    <li key={link}><Link href="#" className="text-sm text-white/40 hover:text-primary transition-colors">{link}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-white/20 text-xs font-medium">© 2026 SIDAZ Technologies Inc.</p>
          <div className="flex gap-6">
             {["Twitter", "LinkedIn", "GitHub"].map(social => (
               <a key={social} href="#" className="text-white/20 hover:text-white transition-colors text-xs font-semibold">{social}</a>
             ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
