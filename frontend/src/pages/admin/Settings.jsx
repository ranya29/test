import React, { useState, useEffect } from "react";
import { Save, User, Palette, Clock, ShieldCheck } from "lucide-react";
import { AdminLayout } from "../../components/layout/AdminLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useTheme } from "../../contexts/ThemeContext";

function Settings() {
  const { theme: currentTheme, updateTheme } = useTheme();
  const [nomEntreprise, setNomEntreprise] = useState("WIC MIC GROUP");
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedSettings = localStorage.getItem("app_settings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setNomEntreprise(parsed.nomEntreprise || "WIC MIC GROUP");
        setSessionTimeout(parsed.sessionTimeout || 30);
      } catch (e) {}
    }
  }, []);

  const handleThemeChange = (e) => {
    const newTheme = e.target.value;
    updateTheme(newTheme);
  };

  const handleSave = (e) => {
    e.preventDefault();

    const settings = {
      nomEntreprise,
      theme: currentTheme,
      sessionTimeout,
    };

    localStorage.setItem("app_settings", JSON.stringify(settings));
    setMessage("Paramètres enregistrés avec succès");

    setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  return (
    <AdminLayout title="Paramètres">
      <div className="max-w-4xl mx-auto w-full space-y-6 min-h-[calc(100vh-10rem)] flex flex-col justify-center pb-8">
  

        <Card className="p-8 rounded-2xl border border-[#E8F0F7] dark:border-space-700 bg-white dark:bg-space-800 shadow-sm dark:shadow-none">
          <form onSubmit={handleSave} className="space-y-8">
            {/* Section: Général */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1F3A5F] dark:text-white border-b border-[#F4F8FB] dark:border-space-700 pb-2 flex items-center gap-2">
                <User size={20} className="text-[#5FA8D3]" /> Général
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-[#1F3A5F] dark:text-slate-300 mb-2">
                  Nom de l’entreprise
                </label>
                <div className="flex items-center border border-[#DCE7F0] dark:border-space-700 dark:bg-space-900 rounded-xl px-4 py-3 focus-within:border-[#5FA8D3] transition">
                  <input
                    type="text"
                    value={nomEntreprise}
                    onChange={(e) => setNomEntreprise(e.target.value)}
                    className="w-full outline-none text-[#1F3A5F] dark:text-slate-200 bg-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Section: Apparence */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1F3A5F] dark:text-white border-b border-[#F4F8FB] dark:border-space-700 pb-2 flex items-center gap-2">
                <Palette size={20} className="text-[#5FA8D3]" /> Apparence
              </h3>
              <div>
                <label className="block text-sm font-medium text-[#1F3A5F] dark:text-slate-300 mb-2">
                  Thème par défaut
                </label>
                <div className="flex items-center border border-[#DCE7F0] dark:border-space-700 dark:bg-space-900 rounded-xl px-4 py-3">
                  <select
                    value={currentTheme}  
                    onChange={handleThemeChange}
                    className="w-full outline-none text-[#1F3A5F] dark:text-slate-200 bg-transparent cursor-pointer"
                  >
                    <option value="clair">Clair</option>
                    <option value="sombre">Sombre</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section: Sécurité */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1F3A5F] dark:text-white border-b border-[#F4F8FB] dark:border-space-700 pb-2 flex items-center gap-2">
                <ShieldCheck size={20} className="text-[#5FA8D3]" /> Sécurité
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-[#1F3A5F] dark:text-slate-300 mb-2">
                  Expiration de session (minutes)
                </label>
                <div className="flex items-center border border-[#DCE7F0] dark:border-space-700 dark:bg-space-900 rounded-xl px-4 py-3">
                  <Clock className="text-[#A5B9C9] dark:text-slate-500 mr-3" size={18} />
                  <input
                    type="number"
                    min="5"
                    max="1440"
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(parseInt(e.target.value))}
                    className="w-full outline-none text-[#1F3A5F] dark:text-slate-200 bg-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" className="flex items-center gap-2 px-8 py-3 bg-[#1F3A5F] dark:bg-primary-600 hover:bg-[#3E6F97] dark:hover:bg-primary-500 text-white rounded-xl font-bold shadow-lg transition-all duration-200 active:scale-95">
                <Save size={20} />
                <span>Enregistrer les paramètres</span>
              </Button>
            </div>
          </form>
        </Card>

        {message && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <ShieldCheck size={18} /> {message}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default Settings;