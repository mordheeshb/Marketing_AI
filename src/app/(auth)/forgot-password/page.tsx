"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div className="space-y-4">
        <div className="w-12 h-12 bg-blue-600/10 border border-blue-600/20 rounded-xl flex items-center justify-center text-blue-500 mb-6">
          <Shield className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight uppercase">Reset Access Key</h1>
        <p className="text-sm text-white/30 font-bold uppercase tracking-widest leading-relaxed">
           Enter your registered email to receive a secure recovery handshake.
        </p>
      </div>

      <div className="space-y-6">
        <div className="space-y-2.5">
          <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 pl-1">
            Recovery Email
          </label>
          <input
            type="email"
            placeholder="operative@sidaz.ai"
            className="w-full h-14 px-6 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder:text-white/10 outline-none focus:border-blue-500/50 transition-all font-medium"
          />
        </div>

        <button className="w-full h-14 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-[0.3em] transition-all shadow-2xl shadow-blue-600/30">
          Send Recovery Signal
        </button>

        <Link 
          href="/login" 
          className="flex items-center justify-center gap-2 text-[10px] font-black text-white/20 hover:text-white uppercase tracking-widest transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          Abort and Return
        </Link>
      </div>
    </div>
  );
}
