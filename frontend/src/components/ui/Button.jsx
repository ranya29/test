import React from 'react';

export const Button = ({ children, variant = "primary", className = "", ...props }) => {
  const variants = {
    primary: "bg-gradient-to-r from-[#1F3A5F] to-[#3E6F97] hover:shadow-xl hover:shadow-[#1F3A5F]/20 text-white active:scale-[0.98] dark:from-primary-600 dark:to-primary-400 dark:hover:shadow-primary-600/20",
    secondary: "bg-[#F4F8FB] hover:bg-[#E8F0F7] text-[#1F3A5F] border border-[#E8F0F7] active:bg-[#D6E6F2] dark:bg-space-800 dark:hover:bg-space-700 dark:text-slate-200 dark:border-space-700 dark:active:bg-space-600",
    danger: "bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-200 active:bg-rose-700 dark:shadow-none",
    outline: "border-2 border-[#1F3A5F] text-[#1F3A5F] hover:bg-[#F4F8FB] active:bg-[#E8F0F7] dark:border-slate-400 dark:text-slate-300 dark:hover:bg-space-800 dark:active:bg-space-700"
  };

  return (
    <button
      className={`px-4 py-2 rounded-2xl font-black uppercase tracking-widest text-xs transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#5FA8D3]/20 dark:focus:ring-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
