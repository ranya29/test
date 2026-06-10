import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('clair');

  useEffect(() => {
    const savedSettings = localStorage.getItem('app_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (parsed.theme) {
          setTheme(parsed.theme);
        }
      } catch (e) {
        console.error("Error parsing app_settings", e);
      }
    }
  }, []);

  useEffect(() => {
    if (theme === 'sombre') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // We can provide a way to update the theme, but Settings.jsx currently just saves to localStorage.
  // Ideally Settings.jsx should use this context to update the theme.
  const updateTheme = (newTheme) => {
    setTheme(newTheme);
    const savedSettings = localStorage.getItem('app_settings');
    let parsed = {};
    if (savedSettings) {
      try {
        parsed = JSON.parse(savedSettings);
      } catch (e) {}
    }
    parsed.theme = newTheme;
    localStorage.setItem('app_settings', JSON.stringify(parsed));
  };

  return (
    <ThemeContext.Provider value={{ theme, updateTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
