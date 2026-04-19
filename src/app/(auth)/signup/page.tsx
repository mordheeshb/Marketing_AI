"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowRight, Check } from "lucide-react";
import { toast } from "react-hot-toast";
import { signIn } from "next-auth/react";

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

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error("Please agree to the Terms & Privacy protocol.");
      return;
    }
    setIsLoading(true);
    
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Account initialized. Authenticating...");
        // Auto-login after signup
        await signIn("credentials", {
          email: formData.email,
          password: formData.password,
          callbackUrl: "/dashboard",
          redirect: true
        });
      } else {
        const data = await res.json();
        toast.error(data.error || "Initialization failed.");
      }
    } catch (error) {
      toast.error("System connection failure.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="space-y-12">
      {/* Heading */}
      <div className="space-y-3">
        <h1 className="text-4xl font-black text-white m-0 uppercase tracking-tighter leading-none">Initialize Node</h1>
        <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.3em] leading-none">
          Deploying Platform Access Credentials / SID_ALPHA_1
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSignup} className="space-y-8">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 pl-1">Primary Node</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-700 group-focus-within:text-white transition-colors" />
              <input
                type="text"
                required
                placeholder="Alex"
                className="input-field h-12 pl-11"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-3">
            <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 pl-1">Secondary Node</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-700 group-focus-within:text-white transition-colors" />
              <input
                type="text"
                required
                placeholder="Forge"
                className="input-field h-12 pl-11"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 pl-1">Email Terminal</label>
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-700 group-focus-within:text-white transition-colors" />
            <input
              type="email"
              required
              placeholder="name@company.ai"
              className="input-field h-12 pl-11"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 pl-1">Secure Pass</label>
          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-700 group-focus-within:text-white transition-colors" />
            <input
              type="password"
              required
              placeholder="••••••••••••"
              className="input-field h-12 pl-11"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-start gap-4 py-2 cursor-pointer group" onClick={() => setAgreed(!agreed)}>
          <div className={`mt-0.5 w-5 h-5 rounded border transition-all flex items-center justify-center ${
            agreed ? "bg-white border-white" : "bg-black border-zinc-900 group-hover:border-zinc-700"
          }`}>
            {agreed && <Check className="w-3 h-3 text-black stroke-[4]" />}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600 leading-relaxed group-hover:text-zinc-400 transition-colors">
            Authorize <Link href="/terms" className="text-white hover:text-zinc-400 border-b border-zinc-900 pb-0.5 transition-all">Terms</Link> and <Link href="/privacy" className="text-white hover:text-zinc-400 border-b border-zinc-900 pb-0.5 transition-all">Privacy protocol</Link>.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full h-14 text-[11px] font-black uppercase tracking-[0.3em]"
        >
          {isLoading ? (
            <div className="flex items-center gap-3">
               <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
               <span>Initializing Deployment...</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
               <span>Initialize</span>
               <ArrowRight className="w-4 h-4" />
            </div>
          )}
        </button>
      </form>

      {/* External Gateways */}
      <div className="space-y-4">
        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-zinc-900" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#030712] px-6 text-[9px] font-black uppercase tracking-[0.4em] text-zinc-800">External Gateways</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={handleGoogleSignup}
            className="btn-secondary h-12 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3"
          >
            <GoogleIcon /> Google
          </button>
          <button
            type="button"
            className="btn-ghost h-12 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 !cursor-not-allowed opacity-40 "
          >
            <GithubIcon /> GitHub
          </button>
        </div>
      </div>

      <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-zinc-700 pt-4">
        Returning operative?{" "}
        <Link href="/login" className="text-white hover:text-zinc-400 border-b border-zinc-900 pb-0.5 transition-all">
           Authenticate Session
        </Link>
      </p>
    </div>
  );
}
