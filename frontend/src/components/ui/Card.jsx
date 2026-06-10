import React from 'react';

export const Card = ({ children, className = "", title, icon: Icon, description }) => {
  return (
    <div className={`bg-white/90 dark:bg-space-800/90 backdrop-blur-2xl rounded-3xl shadow-[0_20px_50px_rgba(31,58,95,0.06)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-white dark:border-space-700 p-6 transition-all duration-300 hover:shadow-[0_24px_60px_rgba(31,58,95,0.12)] dark:hover:shadow-[0_24px_60px_rgba(0,0,0,0.3)] hover:-translate-y-1 relative overflow-hidden group ${className}`}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#F4F8FB] dark:bg-space-700/50 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"></div>
      
      {title && (
        <div className="flex items-center gap-4 mb-6 relative z-10">
          {Icon && (
            <div className="p-3 bg-[#F4F8FB] dark:bg-space-700 text-[#1F3A5F] dark:text-primary-300 rounded-2xl group-hover:bg-gradient-to-br group-hover:from-[#1F3A5F] group-hover:to-[#3E6F97] dark:group-hover:from-primary-600 dark:group-hover:to-primary-400 group-hover:text-white transition-all duration-300 shadow-sm">
              <Icon size={24} />
            </div>
          )}
          <div>
            <h3 className="text-xl font-black text-[#1F3A5F] dark:text-white tracking-tight">{title}</h3>
            {description && <p className="text-sm font-bold text-[#A5B9C9] dark:text-slate-400 italic">{description}</p>}
          </div>
        </div>
      )}
      <div className="relative z-10 text-[#1F3A5F] dark:text-slate-200">
        {children}
      </div>
    </div>
  );
};
