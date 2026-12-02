"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  clearSession,
  ensureDemoUser,
  getSession,
  saveSession,
  type AuthRole,
  type SessionUser,
} from "@/lib/auth";

type RegisterInput = {
  name: string;
  email: string;
  phone: string;
  district: string;
  role: AuthRole;
  password: string;
};

type AuthContextValue = {
  user: SessionUser | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<SessionUser>;
  register: (input: RegisterInput) => Promise<SessionUser>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    ensureDemoUser()
      .catch(() => undefined)
      .then(() => {
        if (!active) return;
        setUser(getSession());
        setReady(true);
      });

    const syncSession = () => setUser(getSession());
    window.addEventListener("storage", syncSession);
    return () => {
      active = false;
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      user?: SessionUser;
      error?: string;
    };

    if (!response.ok || !data.user) {
      throw new Error(data.error || "Unable to log in.");
    }

    saveSession(data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    const data = (await response.json().catch(() => ({}))) as {
      user?: SessionUser;
      error?: string;
    };

    if (!response.ok || !data.user) {
      throw new Error(data.error || "Could not create your account.");
    }

    saveSession(data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    void fetch("/api/auth/logout", { method: "POST" });
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
