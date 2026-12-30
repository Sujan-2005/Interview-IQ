import React from "react";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}) {
  const variants = {
    primary:
      "bg-[#0F3D1E] hover:bg-[#14532D] text-white border border-transparent shadow-xs",
    accent:
      "bg-[#B8F226] hover:bg-[#A6E219] text-[#111827] border border-transparent font-semibold",
    secondary:
      "bg-white hover:bg-[#F1F3EC] text-[#111827] border border-[#E3E7DC]",
    ghost:
      "bg-transparent hover:bg-[#F1F3EC] text-[#5A655E] hover:text-[#111827] border border-transparent",
    danger:
      "bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-transparent",
  };

  const sizes = {
    sm: "px-3.5 py-2 text-xs rounded-xl",
    md: "px-5 py-2.5 text-sm rounded-xl",
    lg: "px-6 py-3.5 text-sm rounded-xl",
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "", dark = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border transition-colors ${
        dark
          ? "bg-[#0F3D1E] border-[#14532D] text-white"
          : "bg-white border-[#E3E7DC] text-[#111827]"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = "neutral", className = "" }) {
  const tones = {
    neutral: "bg-[#F1F3EC] text-[#5A655E] border-[#E3E7DC]",
    lime: "bg-[#B8F226] text-[#111827] border-transparent",
    forest: "bg-[#0F3D1E] text-white border-transparent",
    success: "bg-[#DCFCE7] text-[#16A34A] border-[#16A34A]/20",
    warning: "bg-[#FEF3C7] text-[#D97706] border-[#D97706]/20",
    error: "bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/20",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="bg-white border border-[#E3E7DC] rounded-2xl p-10 text-center flex flex-col items-center justify-center">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-[#111827] mb-1.5">{title}</h3>
      <p className="text-sm text-[#5A655E] max-w-md mb-5">{description}</p>
      {action}
    </div>
  );
}

export function LoadingState({ message = "Loading..." }) {
  return (
    <div className="bg-white border border-[#E3E7DC] rounded-2xl p-12 flex flex-col items-center justify-center gap-3">
      <div className="w-7 h-7 rounded-full border-2 border-[#0F3D1E] border-t-transparent animate-spin" />
      <p className="text-sm text-[#5A655E] font-medium">{message}</p>
    </div>
  );
}
