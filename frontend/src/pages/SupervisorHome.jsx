import React from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';

function SupervisorHome() {
  return (
    <AdminLayout title="Aperçu du système">
      <div className="space-y-12">
        {/* Welcome Section */}
        <div className="relative px-2 py-6">
          <div className="space-y-5 max-w-3xl">
            <h2 className="text-4xl md:text-5xl xl:text-6xl font-black text-[#1F3A5F] dark:text-white tracking-tight leading-[1.1]">
              Bonjour, <span className="text-[#5FA8D3] dark:text-primary-400">Superviseur</span>
            </h2>

            <p className="text-lg md:text-xl font-medium text-[#5E81A2] dark:text-slate-400 leading-relaxed max-w-2xl">
              Bienvenue sur votre espace de pilotage. Consultez en un coup d’œil les
              indicateurs clés, l’état d’avancement des opérations et la performance
              globale de <span className="font-bold text-[#1F3A5F] dark:text-white">WIC MIC GROUP</span>.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default SupervisorHome;
