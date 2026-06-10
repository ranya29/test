import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, ShieldAlert, Eye, EyeOff, Sun, Moon } from "lucide-react";
import api from "../services/api";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useTheme } from "../contexts/ThemeContext";

// Imports des deux versions du logo
import logoMic from "../assets/logo-mic-commandvision.png";
import logoMicDark from "../assets/logo-mic-commandvision-darkmode.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { theme, updateTheme } = useTheme();
  const darkMode = theme === 'sombre';
  const setDarkMode = (isDark) => updateTheme(isDark ? 'sombre' : 'clair');
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/login", { email, password });

      const token = response.data.token;
      const user = response.data.user;

      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") navigate("/admin");
      else if (user.role === "superviseur") navigate("/superviseur");
    } catch (err) {
      setError("Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#F4F8FB] dark:bg-[#0B1423] font-sans transition-colors duration-500">
      {/* Bouton Dark Mode */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="fixed top-8 right-8 z-50 p-3 rounded-2xl bg-white dark:bg-[#1A2635] shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 border border-white dark:border-[#2C3E50]"
      >
        {darkMode ? (
          <Sun size={24} className="text-[#FFD700]" />
        ) : (
          <Moon size={24} className="text-[#1F3A5F]" />
        )}
      </button>

      {/* Background décoratif */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] h-[500px] w-[500px] rounded-full bg-[#D6E6F2] dark:bg-[#1F3A5F]/30 blur-[120px] opacity-50 transition-colors duration-500" />
        <div className="absolute bottom-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full bg-[#BFD8EA] dark:bg-[#5FA8D3]/20 blur-[120px] opacity-40 transition-colors duration-500" />
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] [background-image:linear-gradient(to_right,#1F3A5F_1px,transparent_1px),linear-gradient(to_bottom,#1F3A5F_1px,transparent_1px)] [background-size:45px_45px]" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-6 lg:px-16 xl:px-24 py-10">
        <div className="w-full max-w-7xl grid lg:grid-cols-[1.1fr_0.9fr] gap-10 xl:gap-20 items-center">
          {/* Section gauche */}
          <div className="hidden lg:flex flex-col justify-center min-h-[620px] relative">
            <div className="flex flex-col items-start">
              {/* LOGO Dynamique : Change selon le mode */}
              <img
                src={darkMode ? logoMicDark : logoMic}
                alt="MIC CommandVision"
                className="absolute top-0 -left-16 h-20 xl:h-28 w-auto object-contain cursor-pointer transition-all duration-300 transform hover:scale-105 active:scale-90 select-none hover:drop-shadow-lg"
              />

              {/* BLOC TEXTE */}
              <div className="ml-4 mt-12 xl:mt-16 max-w-xl transition-all duration-500">
                <h1 className="text-5xl xl:text-6xl 2xl:text-7xl font-black leading-[1.05] tracking-tight text-[#1F3A5F] dark:text-white">
                  Suivi Intelligent <br />
                  <span className="text-[#5FA8D3]">de vos Commandes</span>
                </h1>
                <p className="mt-8 text-lg xl:text-xl leading-relaxed text-[#3E6F97] dark:text-[#5FA8D3] font-semibold max-w-md italic border-l-4 border-[#5FA8D3] pl-4">
                  « Orchestrez votre performance industrielle au rythme du temps réel. »
                </p>
                <p className="mt-6 text-base xl:text-lg leading-relaxed text-[#5E81A2] dark:text-[#CAD9E6] font-medium max-w-lg">
                  Plus qu'un suivi de commandes, une immersion complète au cœur de votre production pour piloter vos flux avec une précision inédite.
                </p>
                <p className="mt-4 text-base xl:text-lg leading-relaxed text-[#5E81A2] dark:text-[#CAD9E6] font-medium opacity-80">
                  Connectez-vous pour activer votre pilotage.
                </p>
              </div>
            </div>
          </div>

          {/* Section droite */}
          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-[440px] flex flex-col gap-8 rounded-[2.5rem] border border-white dark:border-[#2C3E50] bg-white/85 dark:bg-[#1A2635]/90 backdrop-blur-3xl shadow-[0_24px_60px_-10px_rgba(31,58,95,0.12)] p-8 md:p-10 xl:p-12 transition-all duration-500">
              {/* Version mobile du branding */}
              <div className="lg:hidden flex flex-col items-center text-center gap-4">
                <img
                  src={darkMode ? logoMicDark : logoMic}
                  alt="MIC CommandVision"
                  className="h-14 xl:h-20 w-auto object-contain"
                />
              </div>

              {/* En-tête formulaire */}
              <div className="flex flex-col gap-2 text-center">
                <h2 className="text-2xl md:text-3xl font-black tracking-tight text-[#1F3A5F] dark:text-white transition-colors duration-500">
                  Connexion
                </h2>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5FA8D3]">
                  Authentification sécurisée
                </p>
              </div>

              {/* Formulaire */}
              <form onSubmit={handleLogin} className="flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                  <Input
                    label="Adresse Email"
                    type="email"
                    icon={Mail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@test.com"
                    required
                  />

                  <Input
                    label="Mot de passe"
                    type={showPassword ? "text" : "password"}
                    icon={Lock}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="********"
                    required
                    suffix={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[#A5B9C9] hover:text-[#5FA8D3] transition-colors p-1"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    }
                  />
                </div>

                <div className="flex items-center justify-between text-sm gap-4">
                  <label
                    htmlFor="remember-me"
                    className="flex items-center gap-2 cursor-pointer group select-none"
                  >
                    <div className="relative flex items-center">
                      <svg
                        className="absolute w-5 h-5 pointer-events-none opacity-0 peer-checked:opacity-100 text-white transition-opacity p-1"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  </label>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-2xl py-4 text-sm font-black uppercase tracking-[0.2em] text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                  style={{
                    background: darkMode
                      ? "linear-gradient(135deg, #1F3A5F 0%, #5FA8D3 100%)"
                      : "linear-gradient(135deg, #1F3A5F 0%, #3E6F97 100%)",
                  }}
                >
                  {loading ? (
                    <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin mx-auto" />
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Se Connecter <LogIn size={16} strokeWidth={3} />
                    </span>
                  )}
                </Button>

                {error && (
                  <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-600">
                    <ShieldAlert size={16} className="shrink-0" />
                    <span className="text-xs font-bold">{error}</span>
                  </div>
                )}
              </form>

              {/* Footer */}
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#A5B9C9] dark:text-[#3E6F97] text-center pt-2 border-t border-[#F0F5F9] dark:border-[#2C3E50] transition-colors duration-500">
                MIC CommandVision
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;