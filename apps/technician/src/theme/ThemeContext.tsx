import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { dark, light, Palette } from './tokens';

const KEY = 'moslehathy_theme_mode_v2';

export type ThemeMode = 'system' | 'light' | 'dark';

type Ctx = {
  c: Palette;
  scheme: 'light' | 'dark';
  mode: ThemeMode;
  toggleTheme: () => void;
  setMode: (m: ThemeMode) => void;
};

const ThemeCtx = createContext<Ctx>({
  c: light,
  scheme: 'light',
  mode: 'system',
  toggleTheme: () => {},
  setMode: () => {},
});

async function getStoredMode(): Promise<ThemeMode | null> {
  try {
    if (Platform.OS === 'web') {
      const v = globalThis.localStorage?.getItem(KEY);
      return v === 'dark' || v === 'light' || v === 'system' ? (v as ThemeMode) : null;
    }
    const v = await SecureStore.getItemAsync(KEY);
    return v === 'dark' || v === 'light' || v === 'system' ? (v as ThemeMode) : null;
  } catch {
    return null;
  }
}

async function setStoredMode(v: ThemeMode) {
  try {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.setItem(KEY, v);
      return;
    }
    await SecureStore.setItemAsync(KEY, v);
  } catch {}
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    let alive = true;
    getStoredMode().then((saved) => {
      if (alive && saved) {
        setModeState(saved);
      }
    });
    return () => { alive = false; };
  }, []);

  const scheme: 'light' | 'dark' = mode === 'system' ? systemScheme : mode;

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    setStoredMode(m);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = scheme === 'dark' ? 'light' : 'dark';
    setModeState(next);
    setStoredMode(next);
  }, [scheme]);

  const value = useMemo(
    () => ({
      c: scheme === 'dark' ? dark : light,
      scheme,
      mode,
      toggleTheme,
      setMode,
    }),
    [scheme, mode, toggleTheme, setMode]
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  return useContext(ThemeCtx);
}
