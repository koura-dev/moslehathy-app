import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { api, bindAuth, Session, User } from '../api/client';

const KEY = 'moslehathy.session';

async function readRaw(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(KEY) ?? null;
    return await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}
async function writeRaw(v: string | null) {
  try {
    if (Platform.OS === 'web') {
      if (v === null) globalThis.localStorage?.removeItem(KEY);
      else globalThis.localStorage?.setItem(KEY, v);
      return;
    }
    if (v === null) await SecureStore.deleteItemAsync(KEY);
    else await SecureStore.setItemAsync(KEY, v);
  } catch {}
}

type AuthCtx = {
  ready: boolean;
  session: Session | null;
  user: User | null;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (b: { full_name: string; email: string; password: string; phone: string; governorate: string }) => Promise<User>;
  signOut: () => Promise<void>;
  saveUser: (u: User) => void;
};

const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const sessionRef = useRef<Session | null>(null);

  useEffect(() => {
    let alive = true;
    readRaw().then((raw) => {
      if (!alive) return;
      if (raw) {
        try { const s = JSON.parse(raw); sessionRef.current = s; setSession(s); } catch {}
      }
      setReady(true);
    });
    return () => { alive = false; };
  }, []);

  const persist = useCallback(async (s: Session | null) => {
    sessionRef.current = s;
    setSession(s);
    await writeRaw(s ? JSON.stringify(s) : null);
  }, []);

  // Bind once: the getter reads the ref so a request fired before React
  // re-renders still carries the restored token, and a 401 only signs the
  // user out when we actually sent a token.
  useEffect(() => {
    bindAuth(
      () => sessionRef.current?.access_token ?? null,
      () => { if (sessionRef.current) persist(null); },
    );
  }, [persist]);

  const signIn = useCallback(async (email: string, password: string) => {
    const s = await api.login(email.trim(), password);
    await persist({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: s.user });
    return s.user;
  }, [persist]);

  const signUp = useCallback(async (b: { full_name: string; email: string; password: string; phone: string; governorate: string }) => {
    const s = await api.register(b);
    await persist({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: s.user });
    return s.user;
  }, [persist]);

  const signOut = useCallback(async () => { await persist(null); }, [persist]);

  const saveUser = useCallback((u: User) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, user: u };
      writeRaw(JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ ready, session, user: session?.user ?? null, signIn, signUp, signOut, saveUser }),
    [ready, session, signIn, signUp, signOut, saveUser],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
