import React from 'react';
import { X, AlertCircle, Info, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "./Button";

export const Modal = ({ isOpen, onClose, title, children, footer, type = "info", variant = "default" }) => {
  if (!isOpen) return null;

  const icons = {
    info: <Info className="text-primary-600" size={24} />,
    danger: <Trash2 className="text-rose-600" size={24} />,
    warning: <AlertCircle className="text-amber-600" size={24} />,
    success: <CheckCircle2 className="text-emerald-600" size={24} />,
  };

  const bgStyles = {
    info: "bg-primary-50 dark:bg-primary-900/20",
    danger: "bg-rose-50 dark:bg-rose-900/20",
    warning: "bg-amber-50 dark:bg-amber-900/20",
    success: "bg-emerald-50 dark:bg-emerald-900/20",
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-space-950/80 backdrop-blur-md transition-all duration-300">
      <div className="bg-white dark:bg-space-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-100 dark:border-space-700">
        <div className={`flex items-center justify-between p-5 border-b border-slate-100/50 dark:border-space-700/50 ${variant === "colored" ? bgStyles[type] : ""}`}>
          <div className="flex items-center gap-3">
            {variant === "colored" && (
                <div className={`p-2 rounded-xl bg-white dark:bg-space-800 shadow-sm dark:shadow-none`}>
                    {icons[type]}
                </div>
            )}
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">{title}</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-slate-100 dark:hover:bg-space-700 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl transition-all duration-200 active:scale-90"
          >
            <X size={24} strokeWidth={2.5} />
          </button>
        </div>
        <div className="p-8">
          <div className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            {children}
          </div>
        </div>
        {footer && (
          <div className="flex items-center justify-end gap-3 p-5 bg-slate-50/50 dark:bg-space-800/50 border-t border-slate-100/50 dark:border-space-700/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
