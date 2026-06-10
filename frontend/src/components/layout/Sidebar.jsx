import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  LogOut,
  Settings,
  ChevronRight,
  Bot,
  UserCircle,
  X,
  Clock,
  Plus,
  Layers,
  Trash2,
} from "lucide-react";
import logoMicCommandVision from "../../assets/logo-mic-commandvision.png";
import logoMicDark from "../../assets/logo-mic-commandvision-darkmode.png";
import { useTheme } from "../../contexts/ThemeContext";

const SidebarItem = ({ to, icon: Icon, label, onClick, isOpen }) => (
  <NavLink
    to={to}
    end
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center justify-between px-4 py-3 rounded-xl transition ${
        isActive
          ? "bg-[#1F3A5F] dark:bg-primary-600 text-white"
          : "text-[#5E81A2] dark:text-slate-400 hover:bg-[#F4F8FB] dark:hover:bg-space-800 hover:text-[#1F3A5F] dark:hover:text-white"
      }`
    }
  >
    {({ isActive }) => (
      <>
        <div className="flex items-center gap-3">
          <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
          <span className="font-medium text-sm">{label}</span>
        </div>
        <ChevronRight size={16} className={`transition-transform duration-200 ${isOpen ? "rotate-90" : ""} ${isActive ? "opacity-100" : "opacity-0"}`} />
      </>
    )}
  </NavLink>
);

export const Sidebar = ({ 
  open, 
  onClose,
  // Chat props
  chatProps = null
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("role");
  const { theme } = useTheme();
  const isDark = theme === "sombre";

  const isAssistantActive = location.pathname === "/superviseur/chatbot";
  const [assistantMenuOpen, setAssistantMenuOpen] = useState(isAssistantActive);

  useEffect(() => {
    setAssistantMenuOpen(location.pathname === "/superviseur/chatbot");
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  const adminMenu = [
    {
      items: [
        { to: "/admin", icon: LayoutDashboard, label: "Accueil" },
        { to: "/superviseur/dashboard", icon: LayoutDashboard, label: "Tableaux de bord" },
      ],
    },
    {
      items: [{ to: "/superviseur/chatbot", icon: Bot, label: "Assistant IA" }],
    },
    {
      items: [
        { to: "/admin/users", icon: Users, label: "Liste des utilisateurs" },
        { to: "/admin/users/add", icon: UserPlus, label: "Ajouter un utilisateur" },
      ],
    },
    // {
    //   items: [{ to: "/admin/settings", icon: Settings, label: "Paramètres" }],
    // },
    {
      items: [{ to: "/superviseur/profil", icon: UserCircle, label: "Profil" }],
    },
  ];

  const superviseurMenu = [
    {
      items: [
        { to: "/superviseur", icon: LayoutDashboard, label: "Accueil" },
        { to: "/superviseur/dashboard", icon: LayoutDashboard, label: "Tableaux de bord" }
      ],
    },
    {
      items: [{ to: "/superviseur/chatbot", icon: Bot, label: "Assistant IA" }],
    },
    {
      items: [{ to: "/superviseur/profil", icon: UserCircle, label: "Profil" }],
    },
  ];

  const menu = role === "admin" ? adminMenu : superviseurMenu;

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-72 transform bg-white dark:bg-space-900 border-r border-[#E8F0F7] dark:border-space-800 flex flex-col px-5 py-6 transition-transform duration-300 md:static md:translate-x-0 md:h-full ${
      open ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <button
        onClick={onClose}
        type="button"
        className="md:hidden absolute top-5 left-5 flex items-center justify-center w-11 h-11 rounded-2xl bg-[#F4F8FB] dark:bg-space-800 border border-[#E8F0F7] dark:border-space-700 text-[#5E81A2] dark:text-slate-400 hover:bg-[#E8F0F7] dark:hover:bg-space-700 transition"
        aria-label="Fermer le menu"
      >
        <X size={18} />
      </button>
      <div className="flex items-center justify-center mb-10">
        <img
          src={isDark ? logoMicDark : logoMicCommandVision}
          alt="MIC CommandVision"
          className="h-20 w-auto object-contain transition-all duration-300"
        />
      </div>

      <nav className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
        {menu.map((section) => (
          <div key={section.title}>
            {section.title && (
              <p className="px-3 mb-3 text-xs font-semibold text-[#A5B9C9] dark:text-slate-500 uppercase tracking-wider">
                {section.title}
              </p>
            )}

            <div className="space-y-2">
              {section.items.map((item) => {
                const isAssistant = item.to === "/superviseur/chatbot" && item.label.includes("Assistant");
                return (
                  <div key={item.to} className="space-y-2">
                    <SidebarItem
                      to={item.to}
                      icon={item.icon}
                      label={item.label}
                      onClick={(e) => {
                        if (isAssistant && location.pathname === item.to) {
                          e.preventDefault();
                          setAssistantMenuOpen(!assistantMenuOpen);
                        }
                      }}
                      isOpen={isAssistant && assistantMenuOpen}
                    />
                    {isAssistant && assistantMenuOpen && chatProps && (
                      <div className="space-y-2 pl-4 ml-6 border-l border-[#E8F0F7] dark:border-space-800/60 mt-1 animate-in fade-in slide-in-from-top-2 duration-300">
                        {/* Historique */}
                        <button
                          type="button"
                          onClick={() => chatProps.setHistoryVisible(!chatProps.historyVisible)}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 text-sm font-medium ${
                            chatProps.historyVisible
                              ? "bg-[#1F3A5F]/10 dark:bg-primary-600/20 text-[#1F3A5F] dark:text-primary-400"
                              : "text-[#5E81A2] dark:text-slate-400 hover:bg-[#F4F8FB] dark:hover:bg-space-800 hover:text-[#1F3A5F] dark:hover:text-white"
                          }`}
                        >
                          <Clock size={16} />
                          <span>Historique</span>
                        </button>

                        {/* Nouveau */}
                        <button
                          type="button"
                          onClick={chatProps.clearConversation}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 text-sm font-medium text-[#5E81A2] dark:text-slate-400 hover:bg-[#F4F8FB] dark:hover:bg-space-800 hover:text-[#1F3A5F] dark:hover:text-white"
                        >
                          <Plus size={16} />
                          <span>Nouveau</span>
                        </button>

                        {/* Modèle */}
                        <div className="px-3 py-2 flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#8BA4B8] dark:text-slate-500 uppercase tracking-wider">
                            <Layers size={14} />
                            <span>Modèle</span>
                          </div>
                          <select
                            value={chatProps.selectedModel}
                            onChange={(e) => chatProps.setSelectedModel(e.target.value)}
                            className="w-full bg-[#F4F8FB] dark:bg-space-800 border border-[#E8F0F7] dark:border-space-700 text-xs text-[#1F3A5F] dark:text-slate-200 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-[#5FA8D3] dark:focus:ring-primary-500"
                          >
                            {chatProps.models.map((m) => (
                              <option key={m} value={m} className="dark:bg-space-800 text-[#1F3A5F] dark:text-slate-200">
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Mémoire active */}
                        <button
                          type="button"
                          onClick={() => chatProps.setUseMemory(!chatProps.useMemory)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 text-sm font-medium ${
                            chatProps.useMemory
                              ? "text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/10"
                              : "text-[#5E81A2] dark:text-slate-400 hover:bg-[#F4F8FB] dark:hover:bg-space-800 hover:text-[#1F3A5F] dark:hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${chatProps.useMemory ? "bg-emerald-500" : "bg-slate-400"}`} />
                            <span>{chatProps.useMemory ? "Mémoire active" : "Mémoire désactivée"}</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="pt-6 mt-6 border-t border-[#EEF4F8] dark:border-space-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
          aria-label="Se déconnecter"
        >
          <LogOut size={20} />
          <span className="font-medium text-sm">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};