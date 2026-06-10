import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const AdminLayout = ({ children, title, chatProps = null }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F4F8FB] dark:bg-space-900 font-sans selection:bg-[#5FA8D3]/30 selection:text-[#1F3A5F] dark:selection:bg-primary-500/30 dark:selection:text-primary-100 relative overflow-hidden transition-colors duration-300">
      <div
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 md:hidden ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} chatProps={chatProps} />

      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <Navbar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto w-full max-w-7xl mx-auto scroll-smooth">
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-700 ease-out">
            {children}
          </div>
        </main>
      </div>
      
      <div className="fixed top-[-10%] left-[-5%] h-[500px] w-[500px] rounded-full bg-[#D6E6F2] dark:bg-primary-900/30 blur-[120px] opacity-40 dark:opacity-20 -z-10 animate-pulse pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full bg-[#BFD8EA] dark:bg-primary-800/30 blur-[120px] opacity-30 dark:opacity-20 -z-10 animate-pulse delay-1000 pointer-events-none" />
    </div>
  );
};
