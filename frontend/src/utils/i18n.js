const translations = {
  fr: {
    welcome: "Bienvenue",
    settings: "Paramètres",
    profile: "Profil",
    logout: "Déconnexion",
    addUser: "Ajouter un utilisateur",
    usersList: "Liste des utilisateurs",
    dashboard: "Tableau de bord",
    chatbot: "Assistant IA",
    save: "Enregistrer",
    cancel: "Annuler",
    // Ajoutez d'autres clés ici...
  },
  en: {
    welcome: "Welcome",
    settings: "Settings",
    profile: "Profile",
    logout: "Logout",
    addUser: "Add User",
    usersList: "Users List",
    dashboard: "Dashboard",
    chatbot: "AI Assistant",
    save: "Save",
    cancel: "Cancel",
  }
};

export const t = (key) => {
  const savedSettings = localStorage.getItem("app_settings");
  let lang = "fr";
  
  if (savedSettings) {
    try {
      lang = JSON.parse(savedSettings).language || "fr";
    } catch (e) {}
  }

  return translations[lang][key] || translations["fr"][key] || key;
};
