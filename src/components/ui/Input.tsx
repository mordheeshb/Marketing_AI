"use client";

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = ({ label, error, helperText, className = "", ...props }: InputProps) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">{label}</label>
      )}
      <input
        className={`w-full px-4 py-2.5 rounded-[var(--radius)] border transition-all outline-none text-sm
          ${error 
            ? "border-red-500/50 bg-red-500/5 text-red-200 focus:border-red-500" 
            : "border-[var(--border)] bg-white/5 text-white focus:bg-white/[0.08] focus:border-white/20 placeholder:text-white/20"
          }`}
        {...props}
      />
      {error ? (
        <p className="text-[10px] text-red-500 font-bold ml-1 uppercase tracking-tight">{error}</p>
      ) : helperText ? (
        <p className="text-[10px] text-white/20 font-medium ml-1 leading-relaxed">{helperText}</p>
      ) : null}
    </div>
  );
};
