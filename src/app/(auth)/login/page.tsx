"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "react-hot-toast";

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API delay
    await new Promise((r) => setTimeout(r, 800));

    // Simple session persistence for prototype
    const setSession = (role?: string) => {
      document.cookie = `sidaz_session=active; path=/; max-age=${60 * 60 * 24}; samesite=lax`;
      if (role) {
        document.cookie = `sidaz_role=${role}; path=/; max-age=${60 * 60 * 24}; samesite=lax`;
      }
    };

    if (email.toLowerCase() === "admin@sidaz.ai") {
      if (password === "admin123") {
        setSession("admin");
        toast.success("Identity verified. Accessing Admin node.");
        router.push("/admin/dashboard");
      } else {
        toast.error("Handshake failed. Invalid pass-code.");
        setIsLoading(false);
      }
    } else {
      setSession();
      toast.success("Welcome back, operative.");
      router.push("/dashboard");
    }
  };

  return (
    <div className="space-y-10">
      {/* Heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-white tracking-tight uppercase">Authenticate Session</h1>
        <p className="text-sm text-white/30 font-bold uppercase tracking-widest">
           Accessing Node Systems Center
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-6">
        {/* Login ID */}
        <div className="space-y-2.5">
          <label htmlFor="login-email" className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 pl-1">
            Access Key
          </label>
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.ai"
              required
              className="w-full h-14 pl-12 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder:text-white/10 outline-none focus:border-blue-500/50 focus:bg-white/[0.06] focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between pl-1">
            <label htmlFor="login-password" className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Pass-code
            </label>
            <Link
              href="/forgot-password"
              className="text-[10px] font-black text-blue-500 hover:text-blue-400 uppercase tracking-widest"
            >
              Reset?
            </Link>
          </div>
          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              className="w-full h-14 pl-12 pr-14 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder:text-white/10 outline-none focus:border-blue-500/50 focus:bg-white/[0.06] focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/60 transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Remember me */}
        <div className="flex items-center gap-3 pl-1 cursor-pointer select-none group" onClick={() => setRememberMe(!rememberMe)}>
          <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${
            rememberMe
              ? "bg-blue-600 border-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]"
              : "bg-white/5 border-white/10 group-hover:border-white/20"
          }`}>
            {rememberMe && (
              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="4" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 group-hover:text-white/60 transition-colors">
            Keep active
          </span>
        </div>

        {/* Submit */}
        <button
          id="login-submit"
          type="submit"
          disabled={isLoading}
          className="group relative w-full h-14 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-[0.3em] transition-all duration-300 active:scale-[0.98] shadow-2xl shadow-blue-600/30 overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          {isLoading ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              <span>Initializing...</span>
            </>
          ) : (
            <>
              <span>Authenticate</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="relative pt-4">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/[0.06]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#030712] px-4 text-[9px] font-black uppercase tracking-[0.4em] text-white/10">External Gateways</span>
        </div>
      </div>

      {/* Social Login */}
      <div className="grid grid-cols-2 gap-4">
        <button
          id="login-google"
          type="button"
          className="h-14 flex items-center justify-center gap-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/[0.08] hover:text-white hover:border-white/[0.14] transition-all shadow-xl"
        >
          <GoogleIcon />
          Google
        </button>
        <button
          id="login-github"
          type="button"
          className="h-14 flex items-center justify-center gap-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/[0.08] hover:text-white hover:border-white/[0.14] transition-all shadow-xl"
        >
          <GithubIcon />
          GitHub
        </button>
      </div>

      {/* Footer link */}
      <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-white/20 pt-4">
        New operative?{" "}
        <Link href="/signup" className="text-blue-500 hover:text-white transition-colors">
          Initialize Access
        </Link>
      </p>
    </div>
  );
}