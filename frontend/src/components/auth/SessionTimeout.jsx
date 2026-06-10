import { useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Composant pour gérer la déconnexion automatique en cas d'inactivité.
 * Version Robuste : Utilise localStorage pour synchroniser l'activité entre les onglets.
 */
export const SessionTimeout = ({ children }) => {
  const navigate = useNavigate();
  const checkIntervalRef = useRef(null);
  
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("lastActivity");
    navigate("/");
    window.location.reload();
  }, [navigate]);

  const updateActivity = useCallback(() => {
    localStorage.setItem("lastActivity", Date.now().toString());
  }, []);

  const checkSession = useCallback(() => {
    const savedSettings = localStorage.getItem("app_settings");
    let timeoutMinutes = 30;
    
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        const savedTimeout = parseInt(parsed.sessionTimeout);
        if (!isNaN(savedTimeout) && savedTimeout > 0) {
          timeoutMinutes = savedTimeout;
        }
      } catch (e) {}
    }

    const lastActivity = parseInt(localStorage.getItem("lastActivity") || Date.now().toString());
    const timeoutMs = timeoutMinutes * 60 * 1000;
    const timeElapsed = Date.now() - lastActivity;

    if (timeElapsed >= timeoutMs) {
      console.log(`[Session] Expire après ${timeoutMinutes} min d'inactivité.`);
      logout();
    }
  }, [logout]);

  useEffect(() => {
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
    
    const handleActivity = () => updateActivity();

    // Initialiser l'activité et le vérificateur
    updateActivity();
    checkIntervalRef.current = setInterval(checkSession, 10000); // Vérifier toutes les 10 secondes

    events.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    return () => {
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [updateActivity, checkSession]);

  return children;
};
