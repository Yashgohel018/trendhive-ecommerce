// src/context/ThemeContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('trendhive_theme');
    if (saved) return saved === 'dark';
    // System preference fallback
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  // Apply/remove class on <html> — no transition on first load
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('trendhive_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Toggle with smooth transition — adds is-transitioning class for 350ms
  // so the blanket CSS transition in index.css fires only during theme switch
  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    // Add the transitioning marker BEFORE toggling so CSS picks it up
    root.classList.add('is-transitioning');
    // Toggle the dark class
    setIsDark((prev) => !prev);
    // Remove marker after transitions complete (300ms in CSS + small buffer)
    const timer = setTimeout(() => {
      root.classList.remove('is-transitioning');
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
