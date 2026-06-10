import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { 
  Users, 
  TrendingUp, 
  Package, 
  Clock, 
  ChevronRight,
  ArrowUpRight,
  Activity
} from 'lucide-react';
import api from '../../services/api';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, trend, color }) => (
  <Card className="flex flex-col gap-4 relative overflow-hidden group border-none bg-white dark:bg-space-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
    <div className={`absolute top-0 left-0 w-1.5 h-full ${color}`}></div>
    <div className="flex items-center justify-between">
      <div className={`p-4 rounded-2xl ${color.replace('bg-', 'bg-opacity-10 ')} ${color.replace('bg-', 'text-')} transition-all duration-500 group-hover:scale-110`}>
        <Icon size={28} strokeWidth={2.5} />
      </div>
      {trend && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm border border-emerald-100/50">
          <ArrowUpRight size={14} strokeWidth={3} />
          {trend}
        </div>
      )}
    </div>
    <div className="flex flex-col">
      <span className="text-[#A5B9C9] dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{title}</span>
      <span className="text-4xl font-black text-[#1F3A5F] dark:text-white tracking-tighter mt-1">{value}</span>
    </div>
  </Card>
);

function AdminDashboard() {
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get("/users");
        setUserCount(response.data.length);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <AdminLayout title="Aperçu du système">
      <div className="space-y-12">
        
{/* Welcome Section */}
<div className="relative px-2 py-6">
  <div className="space-y-5 max-w-3xl">
    <h2 className="text-4xl md:text-5xl xl:text-6xl font-black text-[#1F3A5F] dark:text-white tracking-tight leading-[1.1]">
      Bonjour, <span className="text-[#5FA8D3] dark:text-primary-400">Administrateur</span>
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

export default AdminDashboard;