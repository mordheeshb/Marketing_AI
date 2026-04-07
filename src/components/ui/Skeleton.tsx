"use client";

import React from "react";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "rectangular" | "circular";
}

export const Skeleton = ({ className = "", variant = "rectangular" }: SkeletonProps) => {
  const baseClasses = "bg-slate-100 animate-pulse";
  const variantClasses = {
    text: "h-3 w-full rounded",
    rectangular: "rounded-2xl",
    circular: "rounded-full",
  };

  return <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} />;
};
