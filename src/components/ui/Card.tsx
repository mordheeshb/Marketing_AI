"use client";

import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
}

export const Card = ({ children, className = "", title, subtitle, footer }: CardProps) => {
  return (
    <div className={`premium-card group ${className}`}>
      {title && (
        <div className="px-8 py-6 border-b border-white/5 relative z-10">
          <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-primary transition-colors">{title}</h3>
          {subtitle && <p className="text-xs font-semibold uppercase tracking-wider text-white/40 mt-1">{subtitle}</p>}
        </div>
      )}
      <div className="p-8 relative z-10">{children}</div>
      {footer && <div className="px-8 py-6 bg-white/[0.02] border-t border-white/5 relative z-10">{footer}</div>}
    </div>
  );
};
