import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AccessibilitySettings, AuthUser, HealthInfo, LanguageCode } from '../types';
import { api, getStoredToken, setStoredToken } from '../lib/api';

const SETTINGS_KEY = 'yaply_settings_v1';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  textScale: 'md',
  highContrast: false,
  captionsEnabled: true,
  simpleLanguage: false,
  autoDetectLanguage: true,
  autoSpeakReplies: true,
  preferredLanguage: 'en',
  storeRecordingsConsent: false,
};

interface AppContextValue {
  settings: AccessibilitySettings;
  updateSettings: (patch: Partial<AccessibilitySettings>) => void;
  resetSettings: () => void;
  health: HealthInfo | null;
  user: AuthUser | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  pendingLanguage: LanguageCode | null;
  setPendingLanguage: (lang: LanguageCode | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadSettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(loadSettings);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [pendingLanguage, setPendingLanguage] = useState<LanguageCode | null>(null);

  // Sync accessibility classes to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('text-scale-sm', 'text-scale-md', 'text-scale-lg', 'text-scale-xl');
    html.classList.add(`text-scale-${settings.textScale}`);
    html.classList.toggle('high-contrast', settings.highContrast);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage failure
    }
  }, [settings]);

  // Fetch API health & verify existing JWT
  useEffect(() => {
    api
      .health()
      .then((info) => setHealth(info))
      .catch(() => {
        setHealth({
          ok: false,
          aiMode: 'demo',
          aiProvider: 'offline-fallback',
          aiModel: 'none',
          languages: [],
        });
      });

    if (getStoredToken()) {
      api
        .me()
        .then((res) => setUser(res.user))
        .catch(() => {
          setStoredToken(null);
          setUser(null);
        });
    }
  }, []);

  const updateSettings = useCallback((patch: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setStoredToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.register({ name, email, password });
    setStoredToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        health,
        user,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout,
        activeConversationId,
        setActiveConversationId,
        pendingLanguage,
        setPendingLanguage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
