import React from 'react';

export const Input = ({ label, icon: Icon, suffix, className = "", error, ...props }) => {
  return (
    <div className="flex flex-col space-y-1.5 w-full group">
      {label && (
        <label className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-500 transition-colors">
            <Icon size={16} strokeWidth={2.5} />
          </div>
        )}
        <input
          className={`w-full px-5 py-3 ${Icon ? "pl-11" : ""} ${suffix ? "pr-11" : ""} bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-xl focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 dark:focus:border-sky-400/50 outline-none transition-all duration-300 placeholder:text-slate-400 text-slate-900 dark:text-slate-100 font-medium ${error ? "border-red-500 focus:ring-red-100" : ""} ${className}`}
          {...props}
        />
        {suffix && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            {suffix}
          </div>
        )}
      </div>
      {error && <span className="text-[10px] font-bold text-red-500 mt-1 ml-1">{error}</span>}
    </div>
  );
};
