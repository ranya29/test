/**
 * Valide un mot de passe en fonction des paramètres de complexité enregistrés.
 * @param {string} password Le mot de passe à tester
 * @returns {{isValid: boolean, message: string}}
 */
export const validatePassword = (password) => {
  const savedSettings = localStorage.getItem("app_settings");
  let complexity = "simple";
  
  if (savedSettings) {
    try {
      complexity = JSON.parse(savedSettings).passwordComplexity || "simple";
    } catch (e) {}
  }

  // Règles de base
  if (!password || password.length < 4) {
    return { isValid: false, message: "Le mot de passe doit faire au moins 4 caractères." };
  }

  if (complexity === "medium") {
    if (password.length < 8) {
      return { isValid: false, message: "Mode Moyen : Au moins 8 caractères requis." };
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return { isValid: false, message: "Mode Moyen : Doit contenir des lettres et des chiffres." };
    }
  }

  if (complexity === "strong") {
    if (password.length < 8) {
      return { isValid: false, message: "Mode Fort : Au moins 8 caractères requis." };
    }
    const hasUpperCase = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    if (!hasUpperCase || !hasSpecial) {
      return { isValid: false, message: "Mode Fort : Doit contenir au moins une majuscule et un caractère spécial." };
    }
  }

  return { isValid: true, message: "" };
};
