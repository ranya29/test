import React, { useState, useEffect } from "react";
import { Sun, Moon, Menu } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

// Clé localStorage isolée par utilisateur (même logique que SupervisorProfile)
const photoKey = (userId) => `photo_user_${userId}`;

const roleLabel = (role) => {
  if (role === "admin") return "Administrateur";
  if (role === "superviseur") return "Superviseur";
  return role.charAt(0).toUpperCase() + role.slice(1);
};

const getUserName = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.nom || null;
};

const getAvatarName = () => {
  const name = getUserName();
  if (!name) return null;
  const words = name.split(" ").filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]} ${words[1]}`;
  }
  return name;
};

export const Navbar = ({ title, onMenuClick }) => {
  const role = localStorage.getItem("role") || "admin";
  const userName = getUserName();
  const displayName = userName || roleLabel(role);
  const { theme, updateTheme } = useTheme();
  const isDark = theme === "sombre";

  // Read per-user photo, re-read when photo is updated
  const getUserPhoto = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.id) return null;
    return localStorage.getItem(photoKey(user.id));
  };

  const [photo, setPhoto] = useState(getUserPhoto);

  useEffect(() => {
    const handlePhotoUpdate = () => setPhoto(getUserPhoto());
    window.addEventListener("user-photo-updated", handlePhotoUpdate);
    return () => window.removeEventListener("user-photo-updated", handlePhotoUpdate);
  }, []);

  const avatarName = getAvatarName() || roleLabel(role);
  const avatarSrc =
    photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(avatarName)}&background=1F3A5F&color=fff&bold=true&size=128`;

  return (
    <header className="h-20 bg-white dark:bg-space-900 border-b border-[#E8F0F7] dark:border-space-800 px-4 md:px-8 lg:px-10 flex items-center justify-between sticky top-0 z-50 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex items-center justify-center w-11 h-11 rounded-2xl bg-[#F4F8FB] dark:bg-space-800 border border-[#E8F0F7] dark:border-space-700 text-[#5E81A2] dark:text-slate-400 hover:bg-[#E8F0F7] dark:hover:bg-space-700 transition md:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu size={18} />
        </button>

        <div>
          <h2 className="text-2xl font-bold text-[#1F3A5F] dark:text-white leading-none">
            {title}
          </h2>
          <div className="h-1 w-10 bg-[#5FA8D3] dark:bg-primary-400 rounded-full mt-2"></div>
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">

        {/* Dark Mode Toggle */}
        <button
          onClick={() => updateTheme(isDark ? "clair" : "sombre")}
          title={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
          aria-label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
          className="relative p-2.5 rounded-xl bg-[#F4F8FB] dark:bg-space-800 border border-[#E8F0F7] dark:border-space-700 text-[#5E81A2] dark:text-slate-400 hover:text-[#1F3A5F] dark:hover:text-white hover:bg-[#E8F0F7] dark:hover:bg-space-700 transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm"
        >
          {isDark ? (
            <Sun size={18} className="text-amber-400" />
          ) : (
            <Moon size={18} />
          )}
        </button>

        {/* Divider */}
        <div className="hidden sm:block h-8 w-px bg-[#E8F0F7] dark:bg-space-800"></div>

        {/* Profile */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-semibold text-[#1F3A5F] dark:text-white">
              {displayName}
            </span>
            <span className="text-xs text-[#8BA4B8] dark:text-slate-400">
              {role === "admin" ? "Espace administratif" : "Espace superviseur"}
            </span>
          </div>

          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E8F0F7] dark:border-space-700 bg-[#F4F8FB] dark:bg-space-800">
            <img
              src={avatarSrc}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};