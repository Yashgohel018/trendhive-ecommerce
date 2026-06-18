// src/context/AdminAuthContext.jsx
import { createContext, useContext, useState } from 'react';

const STORAGE_KEY   = 'trendhive_admin_session';
const THEME_KEY     = 'trendhive_admin_theme';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  // adminUser is valid if present in localStorage
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch { return null; }
  });

  const [theme, setTheme] = useState(() =>
    localStorage.getItem(THEME_KEY) || 'dark'
  );

  const adminLogout = () => {
    setAdminUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const adminLogin = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to authenticate.' };

      setAdminUser(data.user);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Network connection error.' };
    }
  };

  const adminForgotPassword = async (email) => {
    try {
      const res = await fetch(`${API_URL}/admin/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to request code.' };
      return { success: true, otp: data.otp };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Network connection error.' };
    }
  };

  const adminVerifyOtp = async (email, otp) => {
    try {
      const res = await fetch(`${API_URL}/admin/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Incorrect or expired code.' };
      return { success: true, user: data.user };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Network connection error.' };
    }
  };

  const adminLoginWithOtpSession = (user) => {
    setAdminUser(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  };

  const adminResetPassword = async (email, otp, newPassword) => {
    try {
      const res = await fetch(`${API_URL}/admin/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to reset password.' };
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Network connection error.' };
    }
  };

  const toggleTheme = () => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      return next;
    });
  };

  return (
    <AdminAuthContext.Provider value={{
      adminUser, adminLogout, theme, toggleTheme,
      adminLogin, adminForgotPassword, adminVerifyOtp, adminResetPassword,
      adminLoginWithOtpSession,
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
};

// ─── Theme token helper ────────────────────────────────────────────────────────
// Use this in every admin component to get current-theme colours.
export const getTokens = (theme) => {
  const dark = {
    bgBase:      '#0f0f15',
    bgSurface:   '#17171f',
    bgElevated:  '#1e1e28',
    bgHover:     '#22222e',
    border:      '#2a2a38',
    borderLight: '#32324a',
    text:        '#f3f4f6',
    textSub:     '#b8bac7',
    textMuted:   '#8e91a5',
    accent:      '#ffffff',
    accentPurple:'#c084fc',
    accentBlue:  '#60a5fa',
    accentGreen: '#22c55e',
    accentAmber: '#f59e0b',
    accentRed:   '#ef4444',
    shadow:      '0 4px 24px rgba(0,0,0,0.5)',
    shadowCard:  '0 1px 3px rgba(0,0,0,0.4)',
    sidebarBg:   'linear-gradient(180deg, #13131b 0%, #0f0f15 100%)',
    gradient:    'linear-gradient(135deg, #a855f7, #6366f1)',
  };
  const light = {
    bgBase:      '#f0f2f8',
    bgSurface:   '#ffffff',
    bgElevated:  '#f8f8ff',
    bgHover:     '#f3f4ff',
    border:      '#e2e5f0',
    borderLight: '#d4d7ea',
    text:        '#111827',
    textSub:     '#374151',
    textMuted:   '#9ca3af',
    accent:      '#000000',
    accentPurple:'#525252',
    accentBlue:  '#404040',
    accentGreen: '#16a34a',
    accentAmber: '#d97706',
    accentRed:   '#dc2626',
    shadow:      '0 4px 24px rgba(0,0,0,0.08)',
    shadowCard:  '0 1px 4px rgba(0,0,0,0.07)',
    sidebarBg:   'linear-gradient(180deg, #1e1e2e 0%, #16162a 100%)',
    gradient:    'linear-gradient(135deg, #000000, #525252)',
  };
  return theme === 'light' ? light : dark;
};

